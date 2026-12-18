"""No Mirrors Allowed — shared score/SFX instruments + episode timing + final mix (Part 2+). All synthesised."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
from sfx_lib import SR, Mix, boom, chime, click, creak, drone, footstep, heartbeat, lowpass_fast, pop, riser, sting, t_, thunder, tick, whoosh  # noqa: E402,F401

rng = np.random.default_rng(41)
BLACK, ENDC = 1.2, 2.4


class Ep:
    def __init__(self, here):
        self.here = Path(here)
        self.durs = [float(x) for x in (self.here / "durations.txt").read_text().split(",")]
        self.meta = json.loads((self.here / "lines.json").read_text())
        self.gaps = []
        for l in (self.here / "script.txt").read_text().splitlines():
            if l.strip():
                m = [p for p in l.replace("{", " ").replace("}", " ").split() if p.startswith("gap=")]
                self.gaps.append(float(m[0][4:]) if m else 0.15)
        self.ST = np.concatenate([[0], np.cumsum(self.durs)[:-1]])
        self.END = float(sum(self.durs))
        self.TOTAL = self.END + BLACK + ENDC

    def wt(self, i, prefix):
        cap = self.meta[i]["caption"]
        ws = [w.replace("*", "") for w in cap.split()]
        wt = [len(w) + 2 for w in ws]
        span = max(0.3, self.durs[i] - self.gaps[i] - 0.22)
        t = self.ST[i] + 0.08
        for w, k in zip(ws, wt):
            if w.lower().startswith(prefix):
                return float(t)
            t += span * k / sum(wt)
        return float(self.ST[i])


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------- instruments ----------
def musicbox(f, d=1.8, detune=0.0):
    t = t_(d)
    f = f * (1 + detune)
    x = sum(a * np.sin(2 * np.pi * f * h * t + h) * np.exp(-t * (3.2 + h * 2.2)) for h, a in [(1, 1), (3.0, .22), (5.4, .08), (2.0, .12)])
    x *= 1 + 0.004 * np.sin(2 * np.pi * 5.5 * t)
    return x * np.minimum(1, t / 0.002)


def glass(f, d=2.5):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) for r, a in [(1, 1), (2.76, .5), (5.4, .25), (8.93, .12)]) * np.exp(-t * 1.4)
    return x * np.minimum(1, t / 0.01) * (1 + 0.3 * np.sin(2 * np.pi * 4.3 * t))


def hum(d, f=98.0):
    t = t_(d)
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)
    x = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.01 * t) + 0.25 * np.sin(2 * np.pi * f * 3.02 * t)) * trem
    a = min(0.4, d / 3)
    return x * np.clip(np.minimum(t / a, (d - t) / a), 0, 1) / 1.7


def knock(d=0.35):
    t = t_(d)
    n = lowpass_fast(rng.standard_normal(len(t)), 900) * np.exp(-t * 40)
    th = np.sin(2 * np.pi * (140 * np.exp(-t * 8) + 60) * t) * np.exp(-t * 22)
    return (n * 1.4 + th) * 0.8


def tone(f, d):
    t = t_(d)
    a = min(0.3, d / 4)
    return np.sin(2 * np.pi * f * t) * np.clip(np.minimum(t / a, (d - t) / a), 0, 1)


def rev(x):
    return x[::-1].copy()


def sub(d, f=41.0):
    t = t_(d)
    a = min(0.8, d / 3)
    return np.sin(2 * np.pi * f * t) * np.clip(np.minimum(t / a, (d - t) / a), 0, 1)


# lullaby (E minor), 4 bars of 3/4, music box with a slight drift out of tune
MEL = [76, 79, 83, 81, 79, 76, 74, 76, 78, 79, 78, 74, 76, 79, 83, 86, 84, 83, 81, 79, 78, 76, -1, -1]
BASS = [52, 48, 50, 47]


def lullaby(m, t0, t1, bpm=96, g=-14, drift=0.0, oct_=0):
    beat = 60 / bpm
    k, t = 0, t0
    while t < t1 - 0.05:
        n = MEL[k % len(MEL)]
        if n > 0:
            m.add(musicbox(mtof(n + oct_), 1.6, detune=drift * rng.uniform(-1, 1)), t, g)
        if k % 3 == 0:
            m.add(musicbox(mtof(BASS[(k // 6) % 4] + oct_), 2.2) * 0.8, t, g - 6)
        k += 1
        t += beat



def finish(ep, mus, fx):
    vw = ep.here / "voice48.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ep.here / "voice.mp3"), "-ac", "1", "-ar", str(SR), str(vw)], check=True)
    voice, _ = sf.read(vw)
    vw.unlink()
    vm = Mix(ep.TOTAL)
    vm.add(voice, 0.0, 0)
    win = int(0.25 * SR)
    env_v = np.convolve(np.abs(vm.buf), np.ones(win) / win, mode="same")
    duck = 10 ** (-9 / 20 * np.clip(env_v / (env_v.max() * 0.15), 0, 1))
    mix = vm.buf + mus.buf * duck * 0.55 + fx.buf * 0.6
    mix /= np.abs(mix).max() * 1.05
    sf.write(ep.here / "mix.wav", mix.astype(np.float32), SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(ep.here / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                    "-ar", "48000", "-b:a", "192k", str(ep.here / "mix.mp3")], check=True)
    (ep.here / "mix.wav").unlink()
    print(f"mix.mp3: {ep.TOTAL:.2f}s")
