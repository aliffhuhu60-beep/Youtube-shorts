"""Procedural (synthesised) music + sound effects — 100% original, no samples, no copyright.

Every sound is generated from sine waves and noise with numpy, so the channel owns all of it.
Used by each episode's sound.py:  from sfx_lib import *
"""
import numpy as np

SR = 48000
rng = np.random.default_rng(7)


def t_(d):
    return np.arange(int(d * SR)) / SR


def env(n, a=0.01, r=0.3):
    e = np.ones(n)
    na, nr = min(n, int(a * SR)), min(n, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def lowpass(x, cutoff):
    """One-pole low-pass, cutoff in Hz (scalar or per-sample array)."""
    c = np.broadcast_to(np.asarray(cutoff, float), x.shape)
    a = np.exp(-2 * np.pi * c / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # small, fine for short SFX
        acc = (1 - a[i]) * x[i] + a[i] * acc
        y[i] = acc
    return y


def lowpass_fast(x, cutoff):
    """FFT low-pass for long signals (fixed cutoff)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X[f > cutoff] *= 0
    return np.fft.irfft(X, len(x))


def drone(d, root=55.0, dark=True):
    """Dark ambient pad: detuned sines + slow LFO + filtered wind noise."""
    t = t_(d)
    lfo = 0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t)
    ratios = [1, 1.5, 2.0, 2.4 if dark else 2.52, 3.0]
    x = sum(np.sin(2 * np.pi * root * r * t + 0.3 * np.sin(2 * np.pi * 0.11 * (i + 1) * t)) / (i + 1.5)
            for i, r in enumerate(ratios))
    x = x + 0.5 * sum(np.sin(2 * np.pi * root * r * 1.004 * t) / (i + 2) for i, r in enumerate(ratios[:3]))
    wind = lowpass_fast(rng.standard_normal(len(t)), 400) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.05 * t + 1))
    out = (x * lfo * 0.25 + wind * 0.6)
    return out * env(len(t), 2.0, 2.0)


def boom(d=1.6, f0=70):
    t = t_(d)
    f = f0 * np.exp(-t * 2.5) + 30
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3)
    x += lowpass_fast(rng.standard_normal(len(t)), 300) * np.exp(-t * 8) * 0.5
    return x


def whoosh(d=0.6, up=True):
    t = t_(d)
    n = rng.standard_normal(len(t))
    sweep = np.linspace(300, 4000, len(t)) if up else np.linspace(4000, 300, len(t))
    x = lowpass(n, sweep) - lowpass(n, sweep * 0.3)
    return x * np.sin(np.pi * t / d) ** 2 * 2.5


def heartbeat(d=0.6):
    t = t_(d)
    def thump(dt, amp):
        tt = np.clip(t - dt, 0, None)
        return amp * np.sin(2 * np.pi * 55 * tt) * np.exp(-tt * 18) * (t >= dt)
    return thump(0, 1.0) + thump(0.18, 0.7)


def bell(d=2.2, f=2100):
    t = t_(d)
    parts = [(1, 1.0, 2.2), (2.76, 0.5, 3.5), (5.4, 0.25, 5), (8.93, 0.12, 7)]
    x = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * dec) for r, a, dec in parts)
    return x * env(len(t), 0.002, 0.2) * 0.5


def groan(d=2.2, f0=95, dist=0.0):
    """Zombie groan: vibrato saw through a formant-ish low-pass. dist (0..1) = far away (darker, quieter)."""
    t = t_(d)
    f = f0 * (1 + 0.06 * np.sin(2 * np.pi * 5.5 * t)) * (1 - 0.15 * t / d)
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    x = lowpass(saw + 0.3 * rng.standard_normal(len(t)), 700 * (1 - 0.6 * dist) + 200 * np.sin(np.pi * t / d))
    return x * np.sin(np.pi * t / d) ** 1.5 * (1 - 0.6 * dist)


def creak(d=0.9):
    t = t_(d)
    f = 180 + 120 * np.sin(2 * np.pi * 1.3 * t)
    pulses = (np.sin(2 * np.pi * np.cumsum(f) / SR) > 0.97).astype(float)
    return lowpass(pulses, 2500) * env(len(t), 0.05, 0.3) * 3


def chime(d=1.2):
    t = t_(d)
    return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 4) * a for f, a in [(880, .5), (1320, .35), (1760, .2)])


def sting(d=2.5):
    """Dissonant reveal hit (cluster chord + boom)."""
    t = t_(d)
    x = sum(np.sin(2 * np.pi * f * t) for f in [110, 116.5, 164.8, 233.1]) * np.exp(-t * 1.2) * 0.3
    return x + boom(d, 90) * 0.8


class Mix:
    def __init__(self, seconds):
        self.buf = np.zeros(int(seconds * SR) + SR)

    def add(self, x, at, gain_db=0.0):
        i = int(at * SR)
        x = x[: max(0, len(self.buf) - i)]
        self.buf[i:i + len(x)] += x * 10 ** (gain_db / 20)

    def duck(self, start, end, depth_db=-30, fade=0.25):
        g = np.ones(len(self.buf))
        a, b, f = int(start * SR), int(end * SR), int(fade * SR)
        low = 10 ** (depth_db / 20)
        g[a:b] = low
        g[max(0, a - f):a] = np.linspace(1, low, a - max(0, a - f))
        g[b:b + f] = np.linspace(low, 1, len(g[b:b + f]))
        return g


def footstep(d=0.5, heavy=1.0):
    """Dragging zombie footstep: low thud + scrape."""
    t = t_(d)
    thud = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 22) * heavy
    scrape = lowpass(rng.standard_normal(len(t)), 1800) * np.exp(-((t - .18) / .09) ** 2) * .5
    return thud + scrape


def tummy(d=1.4):
    """Comedic stomach growl: wobbling low tone through a resonant low-pass."""
    t = t_(d)
    f = 120 + 60 * np.sin(2 * np.pi * 3.2 * t) + 40 * np.sin(2 * np.pi * 7.7 * t)
    tone = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR))
    return lowpass(tone, 500) * np.sin(np.pi * t / d) ** 1.2


def click(d=0.12):
    t = t_(d)
    return (np.sin(2 * np.pi * 1800 * t) * np.exp(-t * 60) + rng.standard_normal(len(t)) * np.exp(-t * 90) * .3)


def pop(d=0.3):
    t = t_(d)
    f = 400 + 900 * np.exp(-t * 25)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)


def jingle(d=2.4):
    """Cheerful subscribe sting: rising major arpeggio + bell."""
    out = np.zeros(int(d * SR))
    for i, f in enumerate([523.25, 659.25, 783.99, 1046.5]):
        t = t_(d - i * .12)
        n = np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) * .5 + np.sin(2 * np.pi * f * 2 * t) * np.exp(-t * 6) * .15
        out[int(i * .12 * SR):int(i * .12 * SR) + len(n)] += n
    return out


def clang(d=1.6):
    """Metal colander BONK: inharmonic partials + hit transient."""
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * dec) for f, a, dec in
            [(523, 1.0, 5), (1187, .6, 7), (1873, .45, 9), (2944, .3, 12), (4110, .2, 16)])
    return x * .5 + rng.standard_normal(len(t)) * np.exp(-t * 60) * .6


def leap(d=0.35):
    """Quick upward swish for a cat jump."""
    return whoosh(d, up=True) * .8


def tick(d=0.06, f=3200):
    """Mechanical clock tick."""
    t = t_(d)
    return (np.sin(2 * np.pi * f * t) * np.exp(-t * 120) + rng.standard_normal(len(t)) * np.exp(-t * 200) * .4)


def siren(d=2.5):
    t = t_(d)
    f = 650 + 250 * np.sin(2 * np.pi * 1.6 * t)
    return np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * .35 * env(len(t), .1, .4)


def riser(d=3.0):
    """Rising noise + tone, for building tension into a hit."""
    t = t_(d)
    f = 200 * (8 ** (t / d))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * .4
    noise = lowpass_fast(rng.standard_normal(len(t)), 6000) * .3
    return (tone + noise) * (t / d) ** 2


def thunder(d=3.0):
    t = t_(d)
    n = lowpass_fast(rng.standard_normal(len(t)), 220)
    return n * (np.exp(-t * 1.2) + .6 * np.exp(-((t - .35) / .15) ** 2)) * 3


def windrush(d=2.5):
    return whoosh(d, up=True) * 1.2


def pulse_track(d, bpm=140, notes=(55, 55, 65.4, 55, 49, 55, 73.4, 65.4), gain=1.0):
    """Tense synth ostinato: one plucked bass note per 8th note."""
    out = np.zeros(int(d * SR))
    step = 60 / bpm / 2
    n = int(d / step)
    for i in range(n):
        f = notes[i % len(notes)]
        tt = t_(step * .95)
        saw = 2 * ((f * tt) % 1) - 1 + .5 * (2 * ((f * 2.005 * tt) % 1) - 1)
        note = lowpass_fast(saw, 900) * np.exp(-tt * 9) * gain
        a = int(i * step * SR)
        out[a:a + len(note)] += note[: len(out) - a]
    return out
