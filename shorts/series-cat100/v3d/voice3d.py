#!/usr/bin/env python3
"""Free, local AI voiceover with Kokoro (Apache-2.0, commercial use OK) + timed captions.

Reads a script file (one narration line per row; write "spoken words || caption text" to speak
numbers as words but show them as digits), voices every line, joins them with a short
pause, and writes:
  voice.mp3      the narration
  durations.txt  seconds per line (pass to make_short.py --durations, one image per line)
  subs.srt       captions of 2-4 words, timed inside each line

Setup (once):
  python3 -m venv .venv && .venv/bin/pip install kokoro-onnx soundfile
  download kokoro-v1.0.onnx and voices-v1.0.bin from
  https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0 into models/

Example:
  .venv/bin/python tools/voice_kokoro.py shorts/ep02-saturn/script.txt --out shorts/ep02-saturn
Voices: facts = bm_george (speed 0.95); Cat Apocalypse story series = af_heart --lang en-us (speed 0.92).
Line prefix "~1.15+0.4 " = speed 1.15 and 0.4 s of room after the line (for a character reaction). Inside a line,
"{voice:speed:fx}" switches to a character voice (fx: ghost | mask | radio) and "{}" returns to the narrator; written to segs.json.
A line "[pause 1.5]" (optionally "[pause 1.5] || *DING*") inserts silence for a sound-effect beat.
"""
import argparse
import json
import re
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

GAP = 0.09  # seconds of silence between lines


def radio(x, sr):
    """Old radio speaker: band-pass, grit and hiss."""
    X = np.fft.rfft(np.concatenate([np.zeros(int(.25 * sr)), x, np.zeros(int(.45 * sr))])); f = np.fft.rfftfreq(len(x) + int(.25 * sr) + int(.45 * sr), 1 / sr); X *= (f > 380) * (f < 3000)
    y = np.fft.irfft(X); y = np.tanh(y / (np.abs(y).max() + 1e-9) * 3) * .5; return (y + np.random.default_rng(3).standard_normal(len(y)) * .018).astype(np.float32)


def ghost(x, sr):
    """Infected whisper: the voice plus a detuned low double and a short room tail."""
    n = len(x); lo = np.interp(np.arange(n) * .84, np.arange(n), x); lo = np.interp(np.linspace(0, n - 1, n), np.arange(n), lo); y = np.concatenate([x * 1.0 + .0 * lo, np.zeros(int(.5 * sr))])
    r = np.random.default_rng(5); ir = r.standard_normal(int(.45 * sr)) * np.exp(-np.arange(int(.45 * sr)) / sr * 9); ir /= np.sqrt((ir ** 2).sum()); w = np.fft.irfft(np.fft.rfft(y, 2 * len(y)) * np.fft.rfft(ir, 2 * len(y)))[:len(y)]
    y = y + .33 * w; return (y / np.abs(y).max() * .8).astype(np.float32)


def mask(x, sr):
    """Muffled by a gas mask: hollow low-pass with a tube resonance."""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / sr); X *= (f > 110) / (1 + (f / 1150) ** 4) * (1 + 2.2 * np.exp(-((f - 520) / 130) ** 2)); y = np.fft.irfft(X, len(x)); return (np.tanh(y / np.abs(y).max() * 1.6) * .75).astype(np.float32)


FX = {"ghost": ghost, "mask": mask, "radio": lambda x, sr: radio(x, sr)}


def chunk(line: str) -> list[str]:
    words, out, cur = line.split(), [], []
    for w in words:
        cur.append(w)
        if len(cur) >= 4 or (w[-1] in ".,?!;:" and len(cur) >= 2):
            out.append(" ".join(cur))
            cur = []
    if cur:
        if len(cur) == 1 and out:
            out[-1] += " " + cur[0]
        else:
            out.append(" ".join(cur))
    return out


def ts(s: float) -> str:
    return f"{int(s // 3600):02}:{int(s % 3600 // 60):02}:{s % 60:06.3f}".replace(".", ",")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("script", help="text file, one narration line per row")
    ap.add_argument("--out", required=True, help="output folder")
    ap.add_argument("--models", default="models", help="folder with kokoro-v1.0.onnx and voices-v1.0.bin")
    ap.add_argument("--voice", default="bm_george")
    ap.add_argument("--speed", type=float, default=0.95)
    ap.add_argument("--lang", default="en-gb", help="en-gb for British voices (bm_/bf_), en-us for American (am_/af_)")
    a = ap.parse_args()

    lines = [l.strip() for l in Path(a.script).read_text().splitlines() if l.strip()]
    m = Path(a.models)
    tts = Kokoro(str(m / "kokoro-v1.0.onnx"), str(m / "voices-v1.0.bin"))
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)

    audio, durs, srt, n, t, sr, segs = [], [], [], 1, 0.0, 24000, []
    for line in lines:
        # "spoken text || caption text" lets numbers be spoken as words but shown as digits
        spk = None
        if line.startswith("@"): spk, line = line[1:].split(" ", 1)
        sp, room = a.speed, 0.0
        if m2 := re.match(r"~([\d.]+)(?:\+([\d.]+))? ", line): sp, room, line = float(m2[1]), float(m2[2] or 0), line[m2.end():]
        spoken, _, caption = line.partition("||")
        spoken, caption = spoken.strip(), (caption.strip() or spoken.strip())
        if spoken.startswith("[pause"):  # "[pause 1.5] || *DING*" -> silence (for SFX beats), optional caption
            secs = float(spoken.strip("[]").split()[1])
            samples = np.zeros(int(secs * sr), dtype=np.float32)
        else:
            parts_, cur = [], (spk or a.voice, .8 if spk else sp, None)
            for tok in re.split(r"(\{[^}]*\})", spoken):
                if tok.startswith("{"): q = tok[1:-1].split(":"); cur = (q[0], float(q[1]), q[2]) if q[0] else (a.voice, sp, None)
                elif tok.strip():
                    y, sr = tts.create(tok.strip(), voice=cur[0], speed=cur[1], lang=a.lang)
                    if cur[2]: y = FX[cur[2]](y, sr); segs.append({"voice": cur[0], "t": round(t + sum(map(len, parts_)) / sr, 3), "d": round(len(y) / sr, 3)})
                    parts_.append(y)
            samples = np.concatenate(parts_)
        if spk: samples = radio(samples, sr)
        samples = np.concatenate([samples, np.zeros(int((GAP + room) * sr), dtype=samples.dtype)])
        d = len(samples) / sr
        parts = [] if caption.startswith("[pause") or caption == "-" else chunk(caption)  # "|| -" = no captions
        total_chars = max(1, sum(len(p) for p in parts))
        pt = t + 0.03
        for p in parts:
            pd = (d - GAP - 0.05) * len(p) / total_chars
            srt.append(f"{n}\n{ts(pt)} --> {ts(pt + pd)}\n{p.upper()}\n")
            n += 1
            pt += pd
        audio.append(samples)
        durs.append(d)
        t += d

    wav = out / "voice.wav"
    sf.write(wav, np.concatenate(audio), sr)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(wav),
                    "-af", "highpass=f=75,equalizer=f=220:t=q:w=1:g=1.5,equalizer=f=3400:t=q:w=1:g=3,treble=g=2:f=8500,acompressor=threshold=-20dB:ratio=3:attack=6:release=90:makeup=4,loudnorm=I=-14:TP=-1.5", "-b:a", "192k", str(out / "voice.mp3")], check=True)
    wav.unlink()
    (out / "durations.txt").write_text(",".join(f"{d:.3f}" for d in durs))
    (out / "segs.json").write_text(json.dumps(segs))
    (out / "subs.srt").write_text("\n".join(srt))
    print(f"✅ {len(lines)} lines, {t:.1f}s -> {out}/voice.mp3, subs.srt, durations.txt")


if __name__ == "__main__":
    main()
