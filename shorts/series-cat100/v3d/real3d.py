"""Real recorded sounds (tools/sfx_cc0, CC0) for Cat Apocalypse, from Day 29 on. rec('chain-1') loads one; layer() stacks several; cat()/zombie_()/dog() are the character voices."""
import subprocess
from pathlib import Path
import numpy as np
SR = 48000; LIB = Path(__file__).parents[3] / "tools/sfx_cc0"; _c = {}
def raw(name):
    if name not in _c:
        f = next(q for q in sorted(LIB.glob(name + ".*"))); x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)
        x = x - x.mean(); k = np.where(np.abs(x) > np.abs(x).max() * .012)[0]; x = x[max(0, k[0] - 60):k[-1] + 1]; _c[name] = x / np.abs(x).max()
    return _c[name].copy()
def bend(x, st):
    """Shift pitch by resampling (like a smaller or bigger animal). st: semitones, or a curve [(0..1, st), ...]."""
    if isinstance(st, (int, float)):
        if not st: return x
        st = [(0, st), (1, st)]
    k = np.linspace(0, 1, len(x)); r = 2 ** (np.interp(k, [a for a, _ in st], [b for _, b in st]) / 12); pos = np.cumsum(1 / r) ; n = int(pos[-1]); src = np.interp(np.arange(n), pos, np.arange(len(x)))
    up = 4; X = np.fft.rfft(x, len(x)); y = np.fft.irfft(np.concatenate([X, np.zeros((up * len(x)) // 2 + 1 - len(X))]), up * len(x)) * up; return np.interp(src * up, np.arange(len(y)), y)
def shape(x, a=.004, r=.04, d=None):
    if d: x = x[:int(d * SR)]
    n = len(x); x = x.copy(); na, nr = min(n, int(a * SR)), min(n, int(r * SR)); x[:na] *= np.linspace(0, 1, na); x[n - nr:] *= np.cos(np.linspace(0, np.pi / 2, nr)) ** 2; return x
def tone(x, lo=0, hi=20000):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); g = 1 / np.sqrt(1 + (f / hi) ** 6); g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4) if lo else 1; return np.fft.irfft(X * g, len(x))
def rec(name, st=0, d=None, lo=0, hi=20000, a=.004, r=.06, at=0.0):
    """One recording: st = semitones, d = keep this many seconds (from `at`), lo/hi = soft filters. Peak 1."""
    x = raw(name)[int(at * SR):]; x = bend(x, st); x = tone(x, lo, hi) if lo or hi < 20000 else x; x = shape(x, a, r, d); return x / (np.abs(x).max() + 1e-9)
def layer(*L):
    """layer((sound, at_seconds, gain_db), ...) -> one sound, peak 1."""
    n = max(int(t * SR) + len(x) for x, t, _ in L); o = np.zeros(n)
    for x, t, g in L: i = int(t * SR); o[i:i + len(x)] += x * 10 ** (g / 20)
    return o / (np.abs(o).max() + 1e-9)
def loop(x, d, xf=.25):
    """Seamless bed of length d from a shorter recording."""
    n, k = int(d * SR), int(min(xf, len(x) / SR / 3) * SR); o = np.zeros(n + len(x)); i = 0; w = np.ones(len(x)); w[:k] = np.sin(np.linspace(0, np.pi / 2, k)); w[-k:] = np.cos(np.linspace(0, np.pi / 2, k))
    while i < n: o[i:i + len(x)] += x * w; i += len(x) - k
    return shape(o[:n], .05, .2)
CATST = {"biscuit": -4.5, "sage": -1.5, "pickles": 1.0, "bean": 4.0, "extra": 0.0}
def cat(who, kind="meow", seed=1, d=None, st=0):
    b = CATST[who] + st; j = (np.random.default_rng(seed * 7 + len(who)).random() - .5) * .8; c = lambda *P: [(k, b + j + v) for k, v in P]
    x = {"meow": lambda: bend(raw("cat-1"), c((0, 0), (.5, .4), (1, -.8))), "ask": lambda: bend(raw("cat-1")[:int(.62 * SR)], c((0, -1), (.6, 0), (1, 2.5))), "sad": lambda: bend(raw("cat-1"), c((0, .5), (.35, 0), (1, -4))),
         "yowl": lambda: bend(raw("cat-1"), c((0, 1), (.2, 4), (.7, 3.5), (1, 0))), "trill": lambda: bend(raw("cat-5")[:int(.5 * SR)], c((0, 0), (1, 1.5))), "grumble": lambda: bend(raw("cat-2"), c((0, 0), (1, -1))), "growl": lambda: bend(raw("cat-3"), c((0, -4), (1, -5))),
         "hiss": lambda: raw(f"hiss-{1 + seed % 4}"), "scream": lambda: bend(raw("cat-3"), c((0, 3), (1, 1)))}[kind]()
    x = shape(tone(x, 140 if kind != "growl" else 70), .006, .09, d); return x / np.abs(x).max()
def undead(kind="groan", seed=1, st=0, d=None):
    n = {"groan": ["zombie-1", "zombie-2", "zombie-4"], "roar": ["zombie-5", "zombie-3", "roar-4"], "strain": ["zombie-3"], "far": ["zombie-1", "zombie-2"]}[kind]; x = bend(raw(n[seed % len(n)]), st - 1.5 + 3 * np.random.default_rng(seed).random()); x = tone(x, 60, 1200 if kind == "far" else 7000); x = shape(x, .01, .15, d); return x / np.abs(x).max()
def dog(kind="bark", seed=1, st=-5):
    """Moss: big old dog. bark, woof (soft), growl, pant, whine."""
    if kind == "bark": return layer((rec(f"dog-{1 + seed % 5}", st), 0, 0), (rec(f"dog-{1 + (seed + 1) % 5}", st - .7), .42, -1))
    if kind == "woof": return rec(f"dog-{1 + seed % 5}", st - 2, hi=1800)
    if kind == "growl": x = rec("roar-4", -3, hi=2200); return shape(x, .05, .2)
    if kind == "pant": x = bend(raw("breath-3"), 5); return shape(tone(x, 250, 5200), .03, .1)
    if kind == "whine": x = bend(raw("cat-1"), [(0, 5), (.5, 7), (1, 3)]); return shape(tone(x, 500, 2600), .08, .2)
def hum(d=2.4, notes=((0, 330), (.3, 294), (.55, 262), (.8, 294)), seed=3):
    """Her lullaby, closed mouth: gliding pitch, slow vibrato, breath; almost a pure tone, like a real hum."""
    r = np.random.default_rng(seed); n = int(d * SR); k = np.linspace(0, 1, n); f = np.zeros(n)
    for i, (a, q) in enumerate(notes): f[k >= a] = q
    w = int(.07 * SR); f = np.convolve(np.pad(f, w, "edge"), np.hanning(2 * w + 1) / np.hanning(2 * w + 1).sum(), "same")[w:-w]; t = np.arange(n) / SR; slow = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, int(d * 9)), r.standard_normal(int(d * 9)))
    f = f * .5 * (1 + .009 * np.sin(2 * np.pi * 5.1 * t + .6 * slow) * np.clip(t * 2, 0, 1) + .004 * slow); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * h + r.uniform(0, 6)) * a for h, a in ((1, 1), (2, .42), (3, .12), (4, .05), (5, .02))); amp = .75 + .12 * slow
    for a, _ in notes: amp = amp * (1 - .45 * np.exp(-((k - a) * d / .05) ** 2))
    b = np.fft.irfft(np.fft.rfft(r.standard_normal(n)) * np.exp(-((np.fft.rfftfreq(n, 1 / SR) - 1100) / 700) ** 2), n); x = x * amp + b / np.abs(b).max() * .05 * amp; return shape(x, .12, .35) / np.abs(x).max()
