"""The Last Player Online — shared score/SFX instruments, episode timing and final mix. All synthesised, no samples."""
import json
import re
import subprocess
import sys
from itertools import combinations
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
from sfx_lib import SR, Mix, boom, chime, click, creak, drone, footstep, heartbeat, lowpass_fast, pop, riser, t_, thunder, tick, whoosh  # noqa: E402,F401

rng = np.random.default_rng(2026)
BLACK, ENDC = 1.2, 2.4


def decode(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                         check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32).astype(float)


class Ep:
    def __init__(self, here):
        self.here = Path(here)
        self.durs = [float(x) for x in (self.here / "durations.txt").read_text().split(",")]
        self.meta = json.loads((self.here / "lines.json").read_text())
        self.ST = np.concatenate([[0], np.cumsum(self.durs)[:-1]])
        self.END = float(sum(self.durs))
        self.TOTAL = self.END + BLACK + ENDC
        self.voice = decode(self.here / "voice.mp3")

    def wt(self, i, prefix, nth=0):
        """Start of the (nth) word of line i that begins with prefix. Words are spread over the voiced time only,
        and every phrase break (punctuation) is matched to a real pause in the recording."""
        ws = [w.replace("*", "") for w in self.meta[i]["caption"].split()]
        hits = [n for n, w in enumerate(ws) if w.lower().startswith(prefix)]
        if len(hits) <= nth:
            raise KeyError(f"line {i}: no word starting with {prefix!r}")
        k = hits[nth]
        x = self.voice[int(self.ST[i] * SR):int((self.ST[i] + self.durs[i]) * SR)]
        h = int(0.01 * SR)
        e = np.sqrt(np.mean(x[:len(x) // h * h].reshape(-1, h) ** 2, axis=1))
        on = np.flatnonzero(e > 0.09 * e.max())
        a, b = on[0], on[-1] + 1
        runs = [(q - p, p + 1, q) for p, q in zip(on[:-1], on[1:]) if q - p > 4]          # silent runs inside the line
        breaks = [n for n, w in enumerate(ws[:-1]) if w[-1] in ".,!?"]
        chars = np.cumsum([len(re.sub(r"\W", "", w)) + 1.5 for w in ws])
        exp = [a + (b - a) * chars[n] / chars[-1] for n in breaks]                         # where each pause should be
        runs = [r for r in runs if r[1] - a > 8 and b - r[2] > 10]                         # not a final consonant
        opts = [(bs, cs) for m in range(len(breaks) + 1) for bs in combinations(range(len(breaks)), m) for cs in combinations(runs, m)]
        bs, cuts = min(opts, key=lambda o: 9 * (len(breaks) - len(o[0]))                   # a comma may have no real pause
                       + sum(abs((r[1] + r[2]) / 2 - exp[n]) - 1.2 * r[0] for n, r in zip(*o)))
        breaks = [breaks[n] for n in bs]
        first = 0
        for n, br in enumerate(breaks + [len(ws) - 1]):
            p0 = a if n == 0 else cuts[n - 1][2]
            p1 = b if n == len(breaks) else cuts[n][1]
            if k <= br:
                w = [len(re.sub(r"\W", "", v)) + 1.5 for v in ws[first:br + 1]]
                return float(self.ST[i] + 0.01 * (p0 + (p1 - p0) * sum(w[:k - first]) / sum(w)))
            first = br + 1


def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


# ---------- helpers ----------
def band(x, lo=None, hi=None, order=2):
    if lo and hi:
        s = butter(order, [lo, hi], "bandpass", fs=SR, output="sos")
    else:
        s = butter(order, lo or hi, "highpass" if lo else "lowpass", fs=SR, output="sos")
    return sosfilt(s, x)


def noise(d):
    return rng.standard_normal(int(d * SR))


def fade(x, a=0.005, r=0.05):
    n = len(x)
    e = np.minimum(1, np.arange(n) / (a * SR)) * np.minimum(1, (n - 1 - np.arange(n)) / (r * SR))
    return x * e


def room(x, d=2.0, wet=0.4, dark=3500):
    """Synthetic reverb: convolution with decaying filtered noise."""
    r = np.random.default_rng(9)
    n = int(d * SR)
    ir = band(r.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.0 / d), hi=dark)
    ir /= np.sqrt(np.sum(ir ** 2))
    y = fftconvolve(x, ir) * wet
    y[:len(x)] += x
    return y


def crush(x, step=9, bits=5):
    """Sample-and-hold + coarse levels: the game's sound chip failing."""
    y = np.repeat(x[::step], step)[:len(x)]
    q = 2 ** bits
    return np.round(y * q) / q


def sweep(f0, f1, d, curve=1.0):
    f = f0 * (f1 / f0) ** (np.linspace(0, 1, int(d * SR)) ** curve)
    return 2 * np.pi * np.cumsum(f) / SR


# ---------- instruments ----------
def chip(f, d=0.25, duty=0.25, decay=5.0, vib=0.004):
    """Band-limited pulse wave (additive), soft edge."""
    t = t_(d)
    ph = 2 * np.pi * f * t + vib * f / 5.5 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.15)
    x = sum(2 / (n * np.pi) * np.sin(np.pi * n * duty) * np.cos(n * ph) / (1 + (n * f / 5000) ** 2)
            for n in range(1, 14) if n * f < 9000)
    return fade(x * np.exp(-t * decay), 0.003, min(0.04, d / 4))


def harp(f, d=1.8, detune=0.0):
    t = t_(d)
    f = f * (1 + detune)
    x = sum(a * np.sin(2 * np.pi * f * h * (1 + 0.0004 * h * h) * t) * np.exp(-t * (2.4 + 1.6 * h))
            for h, a in [(1, 1), (2, .45), (3, .22), (4, .1), (5, .05)])
    return fade(x, 0.002, 0.1)


def bell(f, d=2.5):
    t = t_(d)
    return fade(sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in
                    [(1, 1, 1.6), (2.76, .35, 3), (5.4, .12, 6)]), 0.003, 0.2)


def bass(f, d=0.3):
    t = t_(d)
    return fade((np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) + .3 * np.sin(6 * np.pi * f * t)) * np.exp(-t * 3), 0.004, 0.04)


def pad(notes, d, bright=1400, a=0.5):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * mtof(n) * c * t + n) / h for n in notes for c in (0.9985, 1.0015) for h in (1,))
    x = x + 0.25 * sum(np.sin(4 * np.pi * mtof(n) * t) for n in notes)
    return fade(band(x, hi=bright) / len(notes), min(a, d / 3), min(0.6, d / 3))


def kick(d=0.28):
    return fade(np.sin(sweep(170, 48, d, .35)) * np.exp(-t_(d) * 14), 0.001, 0.05)


def hat(d=0.06):
    return band(noise(d), lo=7000) * np.exp(-t_(d) * 70)


def snare(d=0.16):
    return band(noise(d), 900, 6000) * np.exp(-t_(d) * 26) + .4 * np.sin(2 * np.pi * 190 * t_(d)) * np.exp(-t_(d) * 30)


# ---------- the Lumenvale theme (D major, original) : 8 bars of eighth notes, -1 = rest ----------
THEME = [69, -1, 74, 78, -1, 76, -1, 81,   -1, 79, -1, 76, 73, -1, 76, -1,
         78, -1, 83, -1, -1, 81, 78, 74,   76, -1, -1, 74, 71, -1, -1, -1,
         69, -1, 74, 78, -1, 76, -1, 83,   -1, 81, -1, 79, 76, -1, 78, -1,
         79, -1, 78, 74, -1, 71, 74, -1,   76, -1, -1, 73, 76, -1, -1, -1]
CHORDS = [(50, 62, 66, 69), (49, 61, 64, 69), (47, 59, 62, 66), (43, 59, 62, 67),
          (42, 62, 66, 69), (40, 59, 64, 67), (43, 59, 62, 67), (45, 61, 64, 69)]
MOTIF = [69, 74, 78, 76, 81]      # the five notes everything else in the series quotes


# ---------- effects ----------
def firework(d=1.8, f=1.0):
    t = t_(d)
    up = .16 * np.sin(sweep(500 * f, 1900 * f, .38)) * np.linspace(0, 1, int(.38 * SR)) ** 2
    n = len(t)
    b = np.sin(sweep(120, 40, d, .4)) * np.exp(-t * 9) + band(noise(d), 200, 2500)[:n] * np.exp(-t * 11) * .7
    crk = band((rng.random(n) > .9993) * rng.uniform(-1, 1, n), 1800, 9000) * np.exp(-((t - .5) / .35) ** 2) * 9
    out = np.zeros(len(up) + n)
    out[:len(up)] += up
    out[len(up):] += b + crk
    return fade(out, .01, .2)


def chatter(d, people=14):
    """Party babble: random vowel-like syllables, no words."""
    out = np.zeros(int(d * SR) + SR)
    forms = [(730, 1090), (530, 1840), (390, 1990), (570, 840), (440, 1020), (660, 1720)]
    for _ in range(people):
        f0, t = rng.uniform(130, 330), rng.uniform(0, .5)
        while t < d - .3:
            L = rng.uniform(.09, .22)
            tt = t_(L)
            ph = np.cumsum(f0 * (1 + rng.uniform(-.15, .2) * tt / L) * np.ones(len(tt))) / SR
            saw = 2 * (ph % 1) - 1
            a, b = forms[rng.integers(len(forms))]
            s = (band(saw, a * .85, a * 1.18, 1) + .6 * band(saw, b * .9, b * 1.12, 1)) * np.sin(np.pi * tt / L)
            i = int(t * SR)
            out[i:i + len(s)] += s * rng.uniform(.3, 1)
            t += L * rng.uniform(1.0, 1.5) + (rng.random() < .15) * rng.uniform(.2, .7)
    return fade(out[:int(d * SR)] / 3, .3, .3)


def cheer(d=1.0):
    t = t_(d)
    x = sum(band(noise(d), f * .8, f * 1.25, 1) * a for f, a in [(800, 1), (1300, .8), (2600, .4)])
    return (x * .5 + chatter(d, 18) * 1.4) * np.minimum(1, t / .15)


def vanish(f=1.0, d=.5):
    """A player logging off: falling chip blip dissolving into little square crumbs."""
    x = np.sign(np.sin(sweep(1100 * f, 260 * f, d))) * np.exp(-t_(d) * 7) * .35
    x = band(x, hi=4500)
    for k in range(6):
        c = chip(1700 * f * (1 + .12 * k), .05, .5, 30)
        i = int((.12 + .055 * k) * SR)
        x[i:i + len(c)] += c[:len(x) - i] * .3 * (1 - k / 7)
    return fade(x, .002, .05)


def powerdown(d=.55):
    x = np.sin(sweep(700, 28, d, .7)) + .4 * np.sign(np.sin(sweep(350, 14, d, .7)))
    return fade(band(x, hi=3000) * np.linspace(1, .5, int(d * SR)), .002, .06)


def errorbeep():
    a = chip(233, .13, .5, 1, 0) + chip(247, .13, .5, 1, 0) * .8
    b = chip(156, .32, .5, 2, 0) + chip(165, .32, .5, 2, 0) * .8
    return np.concatenate([a, np.zeros(int(.05 * SR)), b])


def crack(d=1.6):
    """Sky splitting: sharp transient, spreading splinters, sub drop."""
    t = t_(d)
    n = len(t)
    x = band(noise(d), 700, 9000) * np.exp(-t * 45) * 1.6
    for k in range(26):
        at = .5 * (k / 26) ** 1.4 + rng.uniform(0, .02)
        L = rng.uniform(.03, .16)
        s = bell(rng.uniform(1400, 5200), L) * .5 + band(noise(L), lo=2500)[:int(L * SR)] * np.exp(-t_(L) * 60) * .6
        i = int(at * SR)
        x[i:i + len(s)] += s[:n - i] * (1 - k / 32)
    return x + np.sin(sweep(95, 30, d, .5)) * np.exp(-t * 3) * 1.1


def tiles(d, r0=5, r1=26):
    """Tile-by-tile deletion: each tile = tiny square tick + drop; the rate climbs from r0 to r1 per second."""
    out = np.zeros(int(d * SR) + SR)
    t = 0.0
    while t < d:
        u = t / d
        f = rng.choice([1, 1.122, 1.335, 1.498, 1.682]) * 780
        s = np.sign(np.sin(sweep(f * 1.8, f * .5, .055))) * np.exp(-t_(.055) * 45) * .5
        s = band(s, hi=5000)
        i = int(t * SR)
        out[i:i + len(s)] += s * rng.uniform(.5, 1) * (.5 + .5 * u)
        t += rng.uniform(.75, 1.25) / (r0 + (r1 - r0) * u)
    return out[:int(d * SR)]


def boops(kind="hi"):
    """Tuto's little electronic syllables."""
    seq = {"hi": [(660, 880), (990, 1320)], "tip": [(880, 1180), (880, 1180), (1320, 1480)], "sad": [(880, 620)]}[kind]
    out = []
    for a, b in seq:
        d = .075
        s = np.sin(sweep(a, b, d)) + .3 * np.sin(2 * sweep(a, b, d))
        out += [fade(s, .004, .02), np.zeros(int(.025 * SR))]
    return np.concatenate(out)


def boing(d=.35):
    return fade(np.sin(sweep(260, 980, d, .6)) * np.exp(-t_(d) * 6), .003, .05)


def step(hard=1.0, d=.14):
    t = t_(d)
    return fade(np.sin(sweep(180, 70, d)) * np.exp(-t * 38) + band(noise(d), 700, 3200) * np.exp(-t * 60) * .55 * hard, .001, .03)


def plank(f=None, d=.22):
    f = f or rng.uniform(210, 340)
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 28), (2.6, .6, 40), (4.3, .3, 60)])
    return fade(x + band(noise(d), 800, 3500) * np.exp(-t * 90) * .5, .001, .03)


def wind(d, f=500):
    t = t_(d)
    return fade(band(noise(d), f * .6, f * 1.6, 1) * (.6 + .4 * np.sin(2 * np.pi * .45 * t + 1)), .4, .5)


def bigdoor(d=1.6):
    """Heavy castle door: slow groaning hinge over a stone rumble."""
    t = t_(d)
    f = 62 + 26 * np.sin(np.pi * t / d) + 5 * np.sin(2 * np.pi * 2.3 * t)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = band(saw, 180, 1500, 1) + .7 * band(saw * (1 + .5 * noise(d)), 500, 900, 1)
    return fade(x + band(noise(d), hi=170) * 2.2, .08, .4)


def sob(d=.5, f0=108, k=1.0):
    """One huge, soft, broken breath-cry (formant-filtered)."""
    t = t_(d)
    f = f0 * (1.12 - .35 * t / d) * (1 + .03 * np.sin(2 * np.pi * 7 * t))
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1 + .25 * noise(d)
    x = band(saw, 330, 560, 1) + .6 * band(saw, 750, 1250, 1) + .25 * band(saw, 2100, 2900, 1)
    return fade(x * np.sin(np.pi * np.minimum(1, t / d)) ** .8 * (.75 + .25 * np.sin(2 * np.pi * 9 * t)) * k, .03, .12)


def panel(d=1.1):
    """Hologram message panel: flicker, rising hum, soft ping."""
    t = t_(d)
    hum = (np.sin(sweep(110, 220, d, .5)) + .5 * np.sin(sweep(331, 662, d, .5))) * np.minimum(1, t / .3)
    gate = np.where(t < .32, (np.sin(2 * np.pi * 17 * t + 4 * np.sin(23 * t)) > 0), 1.0)
    x = hum * band(gate, hi=400) * .5
    p = bell(1174.7, .8) * .5
    i = int(.3 * SR)
    x[i:i + len(p)] += p[:len(x) - i]
    return fade(x, .005, .4)


# ---------- mix ----------
def loudness(x):
    r = subprocess.run(["ffmpeg", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
                       input=np.asarray(x, np.float32).tobytes(), capture_output=True).stderr.decode()
    r = r[r.rindex("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+)", r)[1]), float(re.search(r"Peak:\s+(-?[\d.]+)", r)[1])


def finish(ep, mus, fx, mus_db=0.0, fx_db=0.0, duck_mus=9.0, duck_fx=5.0, target=-14.0):
    """Voice on top; music and effects dip under speech; linear gain to target loudness + true-peak-safe limiter."""
    n = int(round(ep.TOTAL * SR))
    v = np.zeros(n)
    k = min(n, len(ep.voice))
    v[:k] = ep.voice[:k]
    w = int(.02 * SR)
    lev = np.sqrt(np.convolve(v ** 2, np.ones(w) / w, mode="same"))
    gate = (lev > .03).astype(float)
    hold = int(.16 * SR)                                                      # look-ahead/hold, then smooth
    gate = (np.convolve(gate, np.ones(hold), mode="same") > .5).astype(float)
    s = int(.12 * SR)
    act = np.convolve(gate, np.hanning(s) / np.hanning(s).sum(), mode="same")
    bed = mus.buf[:n] * 10 ** ((mus_db - duck_mus * act) / 20) + fx.buf[:n] * 10 ** ((fx_db - duck_fx * act) / 20)
    bed = band(bed, lo=32)
    mix = v + bed
    mix *= np.minimum(1, np.arange(n)[::-1] / (.25 * SR))
    assert np.isfinite(mix).all()
    gain = target - loudness(mix)[0]
    out = ep.here / "mix.mp3"
    for _ in range(4):
        af = f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=60:level=disabled,aresample=48000"
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", af,
                        "-b:a", "192k", str(out)], input=mix.astype(np.float32).tobytes(), check=True)
        lufs, tp = loudness(decode(out))
        if abs(lufs - target) < .15:
            break
        gain += target - lufs
    print(f"mix.mp3: {ep.TOTAL:.2f}s  {lufs:.1f} LUFS  true peak {tp:.1f} dB")
    return v, bed
