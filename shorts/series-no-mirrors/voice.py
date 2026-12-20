"""No Mirrors Allowed — narration builder (Kokoro am_puck, pitch x1.3 like One Wish, tuned per line).

Script line:  {s=0.85 gap=0.3 echo} spoken words || caption with *highlight*
  s     speaking speed for this line (pace = drama)
  gap   silence after the line (seconds)
  echo  the reflection's voice: slightly deeper, doubled, with a cold room echo
  gp    Grandpa's voice (Kokoro bm_george), muffled behind glass
  mom   a "Mom" voice (Kokoro af_heart), muffled — Grandpa imitating Mom in Part 5
  [pause 0.9] || -   silent beat for a sound effect
Writes voice.mp3, durations.txt (per line, after pitch) and lines.json (spoken + caption per line).
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[2]
K = 1.30          # series pitch lift (keeps the One Wish narrator voice)
K_ECHO = 1.16     # reflection voice: same boy, a little deeper
SR = 44100


def parse(line):
    tags = {}
    m = re.match(r"\{([^}]*)\}\s*", line)
    if m:
        for tok in m.group(1).split():
            k, _, v = tok.partition("=")
            tags[k] = float(v) if v else True
        line = line[m.end():]
    sp, _, cap = line.partition("||")
    sp, cap = sp.strip(), cap.strip()
    return sp, (cap or sp), tags


def ff(src, dst, af):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(src), "-af", af, "-ar", str(SR), "-ac", "1", str(dst)], check=True)


def main(ep):
    ep = Path(ep)
    tts = Kokoro(str(ROOT / "models/kokoro-v1.0.onnx"), str(ROOT / "models/voices-v1.0.bin"))
    tmp = Path(tempfile.mkdtemp())
    parts, durs, meta = [], [], []
    for i, raw in enumerate(l for l in (ep / "script.txt").read_text().splitlines() if l.strip()):
        sp, cap, tg = parse(raw)
        gap = tg.get("gap", 0.14)
        if sp.startswith("[pause"):
            x = np.zeros(int(float(sp.strip("[]").split()[1]) * SR), np.float32)
        else:
            words = sp.replace("*", "")
            gp = tg.get("gp"); mom = tg.get("mom")
            a, sr = tts.create(words, voice="bm_george" if gp else ("af_heart" if mom else "am_puck"), speed=tg.get("s", 0.88), lang="en-gb" if gp else "en-us")
            sf.write(tmp / f"r{i}.wav", a, sr)
            k = 0.97 if (gp or mom) else (K_ECHO if tg.get("echo") else K)
            chain = f"asetrate={sr}*{k},aresample={SR},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
            if gp or mom:
                chain += ",lowpass=f=5200,aecho=0.8:0.6:120|260:0.3|0.18"
            elif tg.get("echo"):
                chain += ",chorus=0.6:0.9:40|55:0.4|0.32:0.25|0.4:2|1.3,aecho=0.8:0.7:90|210:0.35|0.22"
            ff(tmp / f"r{i}.wav", tmp / f"p{i}.wav", chain)
            x, _ = sf.read(tmp / f"p{i}.wav", dtype="float32")
            x = np.concatenate([np.zeros(int(0.06 * SR), np.float32), x])
        x = np.concatenate([x, np.zeros(int(gap * SR), np.float32)])
        parts.append(x); durs.append(len(x) / SR)
        meta.append({"spoken": sp, "caption": cap if cap != "-" else "", "echo": bool(tg.get("echo")), "gp": bool(tg.get("gp"))})
    sf.write(tmp / "all.wav", np.concatenate(parts), SR)
    master = "highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1:g=3,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=3,loudnorm=I=-14:TP=-1.5:LRA=7"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp / "all.wav"), "-af", master, "-b:a", "192k", str(ep / "voice.mp3")], check=True)
    (ep / "durations.txt").write_text(",".join(f"{d:.3f}" for d in durs))
    (ep / "lines.json").write_text(json.dumps(meta, indent=1))
    print(f"ok {len(durs)} lines, {sum(durs):.2f}s")


if __name__ == "__main__":
    main(sys.argv[1])
