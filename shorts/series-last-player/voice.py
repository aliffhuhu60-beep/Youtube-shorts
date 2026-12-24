"""The Last Player Online — narration builder (Kokoro; narrator Kit = am_puck pitched x1.30).

Script line:  {s=0.85 gap=0.3} spoken words || caption with *highlight*
  s     speaking speed for this line (pace = drama)
  gap   silence after the line (seconds)
  tuto  Tuto the tutorial robot: bright, chirpy, light metallic comb
  boss  Lord Grumble: huge, deep, slow, big-hall echo
  p2    Player Two = Lumenvale: soft, young, shy blend of a female and a male voice, airy, slightly many-voiced
  npc   Gus the unfinished villager: slow and dusty; from his second line on he is finished, so clearer and brighter
  crowd countdown shouted by several layered voices with slightly different timing
  [pause 0.9] || -   silent beat for a sound effect
Writes voice.mp3, durations.txt (per line, after pitch) and lines.json (spoken, caption, who per line).
"""
import json, re, subprocess, sys, tempfile
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

ROOT = Path(__file__).resolve().parents[2]
K = 1.30          # series pitch lift (keeps the One Wish narrator voice)
PACE = {"kit": 0.93, "tuto": 0.95, "boss": 1.0, "crowd": 1.0, "p2": 0.88, "npc": 0.95}   # speed trim per voice (total must land 48-55 s)
EP_PACE = {"ep04": 0.96, "ep05": 0.95}      # extra speed trim per episode (<= 54 s of speech); Part 1 has none
EP_GAP = {"ep04": 1.2, "ep05": 1.2}       # factor on the gaps of one episode
LINE_PACE = {("ep04", 11): 1.10}   # the thirteenth sentence: any slower and "Kit" stops sounding like "Kit"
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


TRIM = ("silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
        "silenceremove=start_periods=1:start_threshold=-45dB,areverse")
# crowd layers: voice, pitch, start offset (s), gain
CROWD = [("am_puck", 1.24, 0.000, 1.0), ("af_heart", 1.12, 0.022, .6), ("am_michael", 1.02, 0.035, .55),
         ("bf_emma", 1.20, 0.045, .4), ("am_fenrir", 1.10, 0.060, .4)]


def norm(x, rms=0.09):
    """Same active-speech level for every line, so no voice jumps out before the master chain."""
    a = x[np.abs(x) > 0.02 * np.abs(x).max()]
    return x * rms / np.sqrt(np.mean(a ** 2))


def main(ep):
    ep = Path(ep)
    tts = Kokoro(str(ROOT / "models/kokoro-v1.0.onnx"), str(ROOT / "models/voices-v1.0.bin"))
    tmp = Path(tempfile.mkdtemp())

    def say(name, words, voice, speed, k, extra=""):
        """Kokoro -> pitch shift by resampling (k) -> trim -> character effect."""
        lang = "en-gb" if isinstance(voice, str) and voice[0] == "b" else "en-us"
        a, sr = tts.create(words, voice=voice, speed=speed, lang=lang)
        sf.write(tmp / f"r{name}.wav", a, sr)
        ff(tmp / f"r{name}.wav", tmp / f"p{name}.wav", f"asetrate={sr}*{k},aresample={SR},{TRIM}{extra}")
        return sf.read(tmp / f"p{name}.wav", dtype="float32")[0]

    def crowd(i, words, s):
        """Every shouted word is synthesised alone and placed on one clock, so the layers stay readable."""
        ws = words.split()
        slot = 0.62 / s
        out = np.zeros(int((slot * len(ws) + 0.35) * SR), np.float32)
        for v, (voice, k, off, g) in enumerate(CROWD):
            for j, w in enumerate(ws):
                x = norm(say(f"{i}_{v}_{j}", w, voice, 1.0, k)) * g
                a = int((j * slot + off * (1 + 0.4 * ((v + j) % 2))) * SR)
                x = x[:len(out) - a]
                out[a:a + len(x)] += x
        return out

    p2_style = 0.6 * tts.get_voice_style("af_heart") + 0.4 * tts.get_voice_style("am_puck")   # neither he nor she
    ep_pace, ep_gap, npc_lines = EP_PACE.get(ep.name, 1.0), EP_GAP.get(ep.name, 1.0), 0
    parts, durs, meta = [], [], []
    for i, raw in enumerate(l for l in (ep / "script.txt").read_text().splitlines() if l.strip()):
        sp, cap, tg = parse(raw)
        who = next((w for w in ("tuto", "boss", "crowd", "p2", "npc") if tg.get(w)), "kit")
        gap = tg.get("gap", 0.14) * ep_gap
        if sp.startswith("[pause"):
            x = np.zeros(int(float(sp.strip("[]").split()[1]) * SR), np.float32)
        else:
            words = sp.replace("*", "")
            s = tg.get("s", 0.88) * PACE[who] * ep_pace * LINE_PACE.get((ep.name, i), 1.0)
            if who == "kit":
                x = say(i, words, "am_puck", s, K)
            elif who == "tuto":      # female voice up a fourth, thinned, short metallic comb + buzz tremolo
                x = say(i, words, "af_bella", s * 0.86, 1.26,
                        ",highpass=f=260,aecho=0.9:0.75:7|13:0.32|0.18,tremolo=f=42:d=0.22,"
                        "equalizer=f=2600:t=q:w=1:g=4")
            elif who == "boss":      # deep male voice down, chest boost; presence kept so a phone can carry it
                x = say(i, words, "am_onyx", s, 0.80,
                        ",equalizer=f=130:t=q:w=1:g=4,equalizer=f=2200:t=q:w=1:g=5,apad=pad_dur=0.35,"
                        "aecho=0.9:0.8:110|230:0.22|0.12")
            elif who == "p2":        # one take + slow chorus (many voices as one), air on top, small night-sky echo
                x = say(i, words, p2_style, s, 1.16,
                        ",highpass=f=170,equalizer=f=300:t=q:w=1:g=-3,apad=pad_dur=0.3,"
                        "chorus=0.75:0.9:23|37|51:0.38|0.28|0.2:0.35|0.27|0.42:1.8|2.4|2.1,"
                        "treble=g=4:f=5500,aecho=0.9:0.85:160|290:0.16|0.09")
            elif who == "npc":       # old dusty male; first line boxed in like a blockout, then full-range and higher
                npc_lines += 1
                x = (say(i, words, "bm_george", s * 0.92, 0.95,
                         ",highpass=f=240,lowpass=f=4200,tremolo=f=9:d=0.18,equalizer=f=1800:t=q:w=1:g=4")
                     if npc_lines == 1 else
                     say(i, words, "bm_george", s * 1.04, 1.07, ",equalizer=f=2600:t=q:w=1:g=3"))
            else:
                x = crowd(i, words, s)
            x = np.concatenate([np.zeros(int(0.06 * SR), np.float32), norm(x)])
        x = np.concatenate([x, np.zeros(int(gap * SR), np.float32)])
        parts.append(x); durs.append(len(x) / SR)
        meta.append({"spoken": sp, "caption": cap if cap != "-" else "", "who": who})
    allx = np.concatenate(parts)
    sf.write(tmp / "all.wav", allx * min(1, 0.95 / np.abs(allx).max()), SR)
    master = "highpass=f=80,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3200:t=q:w=1:g=3,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=3,loudnorm=I=-14:TP=-1.5:LRA=7"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp / "all.wav"), "-af", master, "-b:a", "192k", str(ep / "voice.mp3")], check=True)
    (ep / "durations.txt").write_text(",".join(f"{d:.3f}" for d in durs))
    (ep / "lines.json").write_text(json.dumps(meta, indent=1))
    print(f"ok {len(durs)} lines, {sum(durs):.2f}s")


if __name__ == "__main__":
    main(sys.argv[1])
