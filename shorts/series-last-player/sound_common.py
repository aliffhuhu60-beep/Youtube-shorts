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
        return self.at(i, hits[nth])

    def words(self):
        """words.json: measured start of every caption word, [] for pauses."""
        return [[round(self.at(i, k), 3) for k in range(len(m["caption"].split()))] for i, m in enumerate(self.meta)]

    def at(self, i, k):
        """Start of word number k of line i."""
        ws = [w.replace("*", "") for w in self.meta[i]["caption"].split()]
        x = self.voice[int(self.ST[i] * SR):int((self.ST[i] + self.durs[i]) * SR)]
        h = int(0.01 * SR)
        e = np.sqrt(np.mean(x[:len(x) // h * h].reshape(-1, h) ** 2, axis=1))
        on = np.flatnonzero(e > (0.2 if self.meta[i].get("who") == "p2" else 0.09) * e.max())   # p2 has an echo tail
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


# =====================================================================================================
# Parts 2-5. Everything below is new; nothing above was changed in sound, so Part 1 still renders the same.
# =====================================================================================================
def put(buf, x, at, g=1.0):
    i = int(at * SR)
    x = x[:max(0, len(buf) - i)]
    buf[i:i + len(x)] += x * g


def layer(*xs):
    """Sum of sounds of different length."""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs:
        out[:len(x)] += x
    return out


def musicbox(f, d=1.6):
    """Toy music box: thin tine with a tiny mechanical click."""
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 3.2), (3.01, .28, 7), (6.2, .1, 14)])
    x[:int(.004 * SR)] += band(noise(.004), lo=3000)[:int(.004 * SR)] * .15
    return fade(x, .001, .15)


def flute(f, d=.5):
    t = t_(d)
    v = 1 + .004 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / .2)
    ph = 2 * np.pi * np.cumsum(f * v) / SR
    x = np.sin(ph) + .22 * np.sin(2 * ph) + .08 * np.sin(3 * ph) + band(noise(d), f * .9, min(f * 2.4, 12000), 1) * .06
    return fade(x, .035, min(.12, d / 3))


def choir(notes, d, vowel=(500, 1000), a=.6):
    """Wordless hum (the memory room, Lumenvale itself): detuned voices through two soft formants."""
    t = t_(d)
    x = np.zeros(len(t))
    for j, n in enumerate(notes):
        for c in (.996, 1.0, 1.0045):
            ph = np.cumsum(mtof(n) * c * (1 + .003 * np.sin(2 * np.pi * (4.3 + .4 * j) * t + 7 * c * n))) / SR
            x += sum(np.sin(2 * np.pi * h * ph + n) / h ** 1.3 for h in range(1, 7))
    y = band(x, hi=vowel[0]) + .5 * band(x, vowel[1] * .8, vowel[1] * 1.3, 1)
    return fade(y / (3 * len(notes)), min(a, d / 3), min(.7, d / 3))


def swish(d=.55, hard=1.0):
    """The Sweeper's broom: soft bristles over stone, one stroke."""
    t = t_(d)
    u = t / d
    x = band(noise(d), 1400, 6500, 1) * (.65 + .35 * band(noise(d), hi=60) / .05 * .1) + .5 * band(noise(d), 350, 1100, 1)
    return fade(x * np.sin(np.pi * u ** .6) ** 1.6 * hard, .02, .08)


def emptybell(f=None, d=3.2):
    """A bell with its fundamental almost missing: hollow, cold, not evil."""
    f = f or mtof(68)
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(.5, .22, .8), (1, .3, 1.0), (1.19, .5, 1.4), (2.0, .3, 2), (2.74, .22, 3)])
    return fade(x, .006, .4)


def sweeper(mus, fx, t0, t1, step=1.3, g=0.0, first_bell=True):
    """Sweeper motif: swish ... swish + one empty bell falling a tritone every second stroke."""
    k, t = 0, t0
    while t < t1 - .2:
        fx.add(room(swish(.62), 2.2, .45), t, -7 + g)
        if k % 2 == (0 if first_bell else 1):
            mus.add(room(emptybell(mtof([74, 68, 73, 67][k // 2 % 4])), 3.0, .6), t + .3, -11 + g)
        k, t = k + 1, t + step


def glowstep(k=0, d=.9):
    """A glowing footprint lighting up."""
    f = mtof([74, 78, 76, 81, 83, 86][k % 6])
    x = bell(f, d) * .8 + chip(f * 2, d, .5, 9) * .12
    x[:int(.12 * SR)] += np.sin(sweep(f / 2, f, .12)) * .25 * np.linspace(1, 0, int(.12 * SR))
    return x


def bloom(d=1.6, root=62):
    """Colour coming back: rising harp glissando inside an opening pad."""
    out = np.zeros(int((d + 1.4) * SR))
    ns = [0, 4, 7, 9, 12, 16, 19, 21, 24, 28, 31]
    for k, n in enumerate(ns):
        put(out, harp(mtof(root + n), 1.3), d * k / len(ns), .3 + .4 * k / len(ns))
    put(out, pad([root, root + 4, root + 7, root + 14], d + 1.2, 2600, d * .8), 0, .5)
    return fade(out, .01, .3)


def scan(d=.7, k=0):
    """Glowing line sweeping up a villager, finishing them; ends on a bright ding (k climbs the D scale)."""
    out = np.zeros(int((d + 1.2) * SR))
    f = mtof([74, 76, 78, 81, 83, 86][k % 6])
    put(out, np.sin(sweep(f / 4, f, d, .8)) * np.linspace(0, 1, int(d * SR)) ** 1.5, 0, .16)
    put(out, band(noise(d), 3000, 9000) * np.linspace(0, 1, int(d * SR)) ** 2, 0, .12)
    put(out, layer(bell(f, 1.2), .5 * musicbox(f * 2, 1.0)), d, .9)
    return out


def clop(hi=True, d=.16):
    """Wooden toy hoof."""
    t, f = t_(d), 760 if hi else 560
    x = np.sin(2 * np.pi * f * t * (1 - .5 * t)) * np.exp(-t * 48) + .5 * np.sin(2 * np.pi * f * 1.9 * t) * np.exp(-t * 80)
    return fade(x + band(noise(d), 600, 2600) * np.exp(-t * 120) * .5, .0005, .03)


def stomp(d=.7):
    t = t_(d)
    return fade(np.sin(sweep(85, 34, d, .5)) * np.exp(-t * 8) + band(noise(d), hi=420) * np.exp(-t * 16) * 1.4, .002, .1)


def needles(n=4, gap=.13):
    """Kevin's knitting needles."""
    out = np.zeros(int((n * gap + .2) * SR))
    for k in range(n):
        f = 2300 if k % 2 else 2750
        t = t_(.09)
        put(out, np.sin(2 * np.pi * f * t) * np.exp(-t * 70) + .4 * np.sin(2 * np.pi * f * 1.52 * t) * np.exp(-t * 90), k * gap + .02 * (k % 2))
    return out


def keyclick(n=1, gap=.11):
    out = np.zeros(int((n * gap + .15) * SR))
    for k in range(n):
        t = t_(.05)
        x = band(noise(.05), 1500, 6000) * np.exp(-t * 130) + .5 * np.sin(2 * np.pi * (330 + 40 * (k % 3)) * t) * np.exp(-t * 90)
        put(out, x, k * gap * (1 + .12 * ((k * 7) % 3 - 1)))
    return out


def birds(d, r=5):
    """Real morning outside: a few far, small chirps (synthesised)."""
    g = np.random.default_rng(r)
    out = np.zeros(int((d + 1) * SR))
    t = .15
    while t < d - .3:
        f = g.uniform(2500, 4100)
        for k in range(g.integers(2, 5)):
            L = g.uniform(.05, .1)
            put(out, fade(np.sin(sweep(f, f * g.uniform(1.12, 1.4), L)), .01, .02), t + k * L * 1.5, g.uniform(.25, .7))
        t += g.uniform(.4, .95)
    return out[:int(d * SR)]


def startup():
    """The game's start-up chime: the five motif notes, rising into an open chord."""
    out = np.zeros(int(3.2 * SR))
    for k, n in enumerate(MOTIF):
        put(out, layer(chip(mtof(n), .5, .25, 5) * .5, bell(mtof(n), 2.0) * .6, harp(mtof(n), 1.6) * .5), k * .11)
    put(out, pad([50, 57, 62, 66, 69], 2.5, 2400, .15), .5, .9)
    return fade(out, .002, .5)


def joinping(k=0):
    """A player coming back: vanish() turned around, rising instead of falling."""
    f = mtof([74, 76, 78, 81, 83, 86, 88, 90][k % 8])
    d = .22
    return fade(chip(f, d, .25, 9) * .7 + np.sin(sweep(f / 2, f, d, .4)) * np.exp(-t_(d) * 10) * .4, .002, .05)


# ---- score players ----
def solo(mus, notes, t0, step, g=-12, wet=.55, detune=0.0, box=False):
    """Lonely harp/bell line in a huge room (as in Part 1); box=True plays it on the music box."""
    for k, n in enumerate(notes):
        if n > 0:
            x = musicbox(mtof(n + 12), 1.8) if box else harp(mtof(n), 2.2, detune * rng.uniform(-1, 1)) + .35 * bell(mtof(n + 12), 2.2)
            mus.add(room(x, 2.8, wet), t0 + k * step, g)


def theme(mus, t0, t1, bars, parts, first=0, g=0.0, power=1.0):
    """The Lumenvale theme. parts = {name: (enter, leave)} or a set/list of names; names:
    lead (chip), sing (flute), box, harp, bass, drums, pad, high (octave sparkle), counter (flute counter-line)."""
    if not isinstance(parts, dict):
        parts = {p: (0, 1e9) for p in parts}
    on = lambda p, t: p in parts and parts[p][0] - .02 <= t < parts[p][1]
    e = (t1 - t0) / (bars * 8)
    for k in range(bars * 8):
        t, j = t0 + k * e, k + first * 8
        n, ch = THEME[j % 64], CHORDS[j // 8 % 8]
        hold = next((q for q in range(1, 5) if THEME[(j + q) % 64] > 0), 5)
        if n > 0:
            if on("lead", t):
                mus.add(chip(mtof(n), e * 1.9, .25, 3.2), t, -11 + g)
                mus.add(chip(mtof(n + 12), e * 1.2, .5, 7), t + .004, -23 + g)
            if on("sing", t):
                mus.add(flute(mtof(n), e * hold * 1.05), t, -14 + g)
            if on("box", t):
                mus.add(musicbox(mtof(n + 12), 1.4), t, -14 + g)
            if on("high", t):
                mus.add(bell(mtof(n + 12), 1.1), t, -21 + g)
        if on("counter", t) and k % 4 == 0:
            mus.add(flute(mtof(ch[1:][(k // 4 + 1) % 3] + (0 if k % 8 else 12)), e * 4), t, -20 + g)
        if on("harp", t):
            mus.add(harp(mtof((ch[1:] + (ch[1] + 12,))[[0, 1, 2, 3, 2, 1, 2, 3][k % 8]]), 1.2), t, -14 + g)
        if k % 2 == 0 and on("bass", t):
            mus.add(bass(mtof(ch[0] - (0 if ch[0] < 45 else 12) + (7 if k % 8 == 6 else 0)), e * 1.8), t, -11 + g)
        if on("drums", t):
            if k % 8 in (0, 3, 4):
                mus.add(kick(), t, -11 + g)
            if k % 4 == 2:
                mus.add(snare(), t, -20 + 5 * (power - 1) + g)
            mus.add(hat(), t, (-26 if k % 2 else -23) + g)
        if k % 8 == 0 and on("pad", t):
            mus.add(pad(ch[1:], e * 8.6, 1400 * power, .1), t, -18 + 3 * (power - 1) + g)


CH_M = [(47, 59, 62, 66), (43, 59, 62, 67), (40, 59, 64, 67), (42, 58, 61, 64)]
LEAD_M = [66, -1, 71, 74, -1, 73, -1, -1,   -1, 67, -1, 71, 69, -1, -1, -1,
          64, -1, 71, 67, -1, 66, -1, -1,   61, -1, -1, 64, 66, -1, -1, -1]


def mystery(mus, t0, t1, bars, lead=True, g=0.0, first=0):
    """Player Two walk: the motif bent into B minor over a tiptoeing plucked bass."""
    e = (t1 - t0) / (bars * 8)
    for k in range(bars * 8):
        t, j = t0 + k * e, k + first * 8
        ch = CH_M[j // 8 % 4]
        if j % 8 in (0, 3, 4, 6):
            mus.add(bass(mtof(ch[0] + (7 if j % 8 == 6 else 0)), e * .8), t, -11 + g)
        if j % 2 == 1:
            mus.add(harp(mtof(ch[1:][j // 2 % 3]), .5), t, -19 + g)
        if j % 4 == 2:
            mus.add(tick() if j % 8 == 2 else hat(), t, -25 + g)
        if lead and LEAD_M[j % 32] > 0:
            mus.add(room(harp(mtof(LEAD_M[j % 32]), 1.2), 1.6, .3), t, -13 + g)
            mus.add(flute(mtof(LEAD_M[j % 32]), e * 1.8), t, -25 + g)


# 8-bar toy waltz in D (six eighths a bar), grown from the five-note motif
WALTZ = [69, -1, 74, -1, 78, -1,   76, -1, -1, 81, -1, -1,   78, -1, 76, -1, 74, -1,   71, -1, -1, -1, 74, -1,
         69, -1, 74, -1, 78, -1,   76, -1, -1, 83, -1, 81,   79, -1, 76, -1, 73, -1,   74, -1, -1, -1, -1, -1]
CH_W = [(50, 62, 66, 69), (45, 61, 64, 69), (47, 59, 62, 66), (43, 59, 62, 67),
        (50, 62, 66, 69), (40, 59, 64, 67), (45, 61, 64, 67), (50, 62, 66, 69)]


def waltz(mus, t0, t1, bars, parts, first=0, g=0.0, holes=()):
    """parts {name: enter time}: box, bass, oom (chip off-beats), harp, sing, drums, pad. holes = eighths that are missing."""
    if not isinstance(parts, dict):
        parts = {p: 0 for p in parts}
    on = lambda p, t: p in parts and t >= parts[p] - .02
    e = (t1 - t0) / (bars * 6)
    for k in range(bars * 6):
        t, j = t0 + k * e, k + first * 6
        ch, q, n = CH_W[j // 6 % 8], j % 6, WALTZ[j % 48]
        if n > 0 and k not in holes:
            if on("box", t):
                mus.add(room(musicbox(mtof(n + 12), 1.5), 1.6, .25), t, -11 + g)
            if on("sing", t):
                hold = next((h for h in range(1, 5) if WALTZ[(j + h) % 48] > 0), 5)
                mus.add(flute(mtof(n), e * hold), t, -14 + g)
        if q == 0 and on("bass", t):
            mus.add(bass(mtof(ch[0] - (12 if ch[0] > 47 else 0)), e * 2), t, -9 + g)
        if q in (2, 4) and on("oom", t):
            for m in ch[1:]:
                mus.add(chip(mtof(m), e * .9, .5, 12), t, -23 + g)
        if on("harp", t):
            mus.add(harp(mtof(ch[1:][[0, 1, 2, 1, 2, 1][q]] + (12 if q == 4 else 0)), 1.0), t, -17 + g)
        if on("drums", t):
            if q == 0:
                mus.add(kick(), t, -13 + g)
            elif q in (2, 4):
                mus.add(hat(.09), t, -19 + g)
        if q == 0 and on("pad", t):
            mus.add(pad(ch[1:], e * 6.5, 1800, .08), t, -16 + g)


def cut(t, *tracks, a=.012):
    """Everything written so far stops dead at t."""
    for m in tracks:
        i, n = int(t * SR), int(a * SR)
        m.buf[i:] = 0
        m.buf[i - n:i] *= np.linspace(1, 0, n)


def swell(track, t0, t1, g0, g1):
    """Automation: gain ramp (dB) on everything already written between t0 and t1; g1 is kept after t1."""
    a, b = int(t0 * SR), int(t1 * SR)
    track.buf[a:b] *= 10 ** (np.linspace(g0, g1, b - a) / 20)
    track.buf[b:] *= 10 ** (g1 / 20)


def endcard(ep, mus, fx, cue):
    """Warm two bars of the theme under SUBSCRIBE; same sound as Part 1."""
    t0 = cue("end card", ep.END + BLACK)
    fx.add(boom(1.2, 62), t0, -10)
    fx.add(pop(), cue("end-card pop", t0 + .55), -11)
    fx.add(room(chime(1.2), 1.6, .3), cue("end-card chime", t0 + 1.3), -14)
    e = (ENDC - .5) / 8
    for k, n in enumerate(THEME[:8]):
        if n > 0:
            mus.add(chip(mtof(n), e * 1.9, .25, 3), t0 + k * e, -13)
            mus.add(harp(mtof(n + 12), 1.0), t0 + k * e, -17)
        mus.add(harp(mtof([50, 57, 62, 66, 69, 66, 62, 57][k]), 1.2), t0 + k * e, -14)
    mus.add(bass(mtof(38), 1.6), t0, -11)


class Cues(dict):
    """cue(name, t) records an event for the visual side and returns t."""
    def __call__(self, name, t):
        self[name] = round(float(t), 2)
        return float(t)


def report(cues, voice, bed, mus, fx, tag):
    if "-v" in sys.argv:
        np.savez(f"/tmp/lpo_{tag}.npz", voice=voice, bed=bed)
    for k, x in sorted(cues.items(), key=lambda c: c[1]):
        print(f"{x:6.2f}  {k}")
