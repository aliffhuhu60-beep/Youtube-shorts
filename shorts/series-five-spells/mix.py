"""Five Spells Left: natural mix. Dry voices at their own pitch and speed, real CC0 recordings, room tone per place, no reverb.
  python3 mix.py ep01   reads epNN/script.txt, epNN/lines/NN.wav, epNN/cues.py -> epNN/mix.mp3, epNN/timing.json
"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfiltfilt
SR, ROOT = 48000, Path(__file__).resolve().parent
LIB = ROOT.parents[1] / "tools/sfx_cc0"
_c = {}

def load(p, rate=1.0):
    k = (str(p), rate)
    if k not in _c:
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-ac", "1", "-ar", str(int(SR / rate)), "-f", "f32le", "-"], check=True, capture_output=True).stdout
        _c[k] = np.frombuffer(raw, np.float32).astype(float)
    return _c[k].copy()

def filt(x, lo=None, hi=None):
    if lo: x = sosfiltfilt(butter(2, lo, "hp", fs=SR, output="sos"), x)
    if hi: x = sosfiltfilt(butter(2, hi, "lp", fs=SR, output="sos"), x)
    return x

def active_rms(x):
    e = np.abs(x); a = x[e > 0.05 * e.max()]
    return np.sqrt(np.mean(a ** 2))

def trim(x):
    e = np.convolve(np.abs(x), np.ones(480) / 480, "same"); on = np.flatnonzero(e > 0.02 * e.max())
    return x[max(0, on[0] - 1400):on[-1] + 4800]

class Scene:
    def __init__(s, total): s.v, s.fx = np.zeros(int(total * SR)), np.zeros(int(total * SR))
    def put(s, buf, x, at, db=0, fi=0.004, fo=0.03):
        a, b = int(fi * SR), int(fo * SR); x = x.copy(); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b)
        i = max(0, int(at * SR)); x = x[:len(buf) - i]; buf[i:i + len(x)] += x * 10 ** (db / 20)
    def sfx(s, name, at, db=-20, rate=1.0, lo=None, hi=None, dur=None, fi=0.004, fo=0.05):
        """db = peak level of the recording in dBFS"""
        f = next(LIB.glob(name + ".*")); x = filt(load(f, rate), lo, hi)
        if dur: x = x[:int(dur * SR)]
        s.put(s.fx, x / np.abs(x).max(), at, db, min(fi, len(x) / SR / 2), min(fo, len(x) / SR / 2))
    def bed(s, name, a, b, db=-40, lo=None, hi=None, fade=1.0, rate=1.0):
        """Room tone: the recording loops with long crossfades so no seam is heard; db = RMS"""
        x = filt(load(next(LIB.glob(name + ".*")), rate), lo, hi); n, c = int((b - a) * SR), min(len(x) // 3, int(1.2 * SR))
        out, i, w = np.zeros(n + len(x)), 0, np.sin(np.linspace(0, np.pi / 2, c))
        y = x.copy(); y[:c] *= w; y[-c:] *= w[::-1]
        while i < n: out[i:i + len(y)] += y; i += len(y) - c
        out = out[:n]; s.put(s.fx, out / np.sqrt(np.mean(out ** 2)), a, db, fade, fade)

def main(ep):
    ep = ROOT / ep; ns = {}; exec((ep / "cues.py").read_text(), ns)
    L = [[c.strip() for c in l.split("|")] for l in (ep / "script.txt").read_text().splitlines() if l.strip()]
    t, W, T = ns["START"], [], []
    for i, (who, _, text) in enumerate(L):
        x = trim(filt(load(ep / f"lines/{i:02d}.wav"), lo=75)); x *= 10 ** ((-21 + ns["LEVEL"].get(i, 0)) / 20) / active_rms(x)
        t += ns["BEFORE"].get(i, 0); W.append(x); T.append({"i": i, "who": who, "text": text, "start": round(t, 3), "end": round(t + len(x) / SR, 3)}); t += len(x) / SR + ns["AFTER"].get(i, 0.28)
    total = t + ns["TAIL"]; s = Scene(total)
    for x, k in zip(W, T): s.put(s.v, x, k["start"])
    ns["cues"](s, lambda i: T[i]["start"], lambda i: T[i]["end"], total)
    w = int(0.03 * SR); act = (np.sqrt(np.convolve(s.v ** 2, np.ones(w) / w, "same")) > 0.006).astype(float)
    h = np.hanning(int(0.5 * SR)); act = np.clip(np.convolve(act, h / h.sum(), "same") * 1.3, 0, 1)
    mix = s.v + s.fx * 10 ** (-ns.get("DUCK", 5) * act / 20)   # a small, slow dip: never pumping
    out = ep / "mix.mp3"; raw = mix.astype(np.float32).tobytes(); g = 0.0
    for _ in range(3):
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"volume={g:.2f}dB,alimiter=limit=0.84:attack=4:release=120:level=disabled", "-b:a", "256k", str(out)], input=raw, check=True)
        r = subprocess.run(["ffmpeg", "-i", str(out), "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; j = json.loads(r[r.rindex("{"):r.rindex("}") + 1]); g += -15 - float(j["input_i"])
    json.dump({"total": total, "lines": T}, open(ep / "timing.json", "w"), indent=1); print(f"{total:.1f}s, {j['input_i']} LUFS, peak {j['input_tp']} dB")

if __name__ == "__main__": main(sys.argv[1])
