"""The Endless Train — Part 1 sound design. All music and SFX are synthesised here (no samples)."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import SR, Mix, boom, chime, click, creak, heartbeat, jingle, lowpass_fast, pop, t_, whoosh  # noqa: E402

rng = np.random.default_rng(11)
durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = sum(durs) + 1.9
L = lambda i, dt=0.0: float(starts[i] + dt)  # noqa: E731


# ---------- instruments ----------
def mtof(m):
    return 440 * 2 ** ((m - 69) / 12)


def musicbox(f, d=1.6):
    t = t_(d)
    x = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t * (3 + h * 2.2)) for h, a in [(1, 1), (2.76, .35), (5.4, .12)])
    return x * np.minimum(1, t / 0.004)


def pad(f, d, bright=0.5):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * f * (1 + det) * t + p) for det, p in [(-.004, 0), (0, 1), (.005, 2)])
    x += bright * 0.4 * np.sin(2 * np.pi * f * 2 * t)
    a = min(0.8, d / 3)
    e = np.minimum(1, np.minimum(t / a, (d - t) / a))
    return x * np.clip(e, 0, 1) / 3


def pluck(f, d=0.6):
    t = t_(d)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 9) * np.minimum(1, t / 0.003)


def score(t0, t1, chords, bpm=118, box=True, bright=0.5, sparse=1, oct_=0):
    """Chord loop from t0 to t1: pads + music-box arpeggio (1 note per beat * sparse)."""
    m = Mix(total)
    beat = 60 / bpm
    bar = beat * 4
    k = 0
    t = t0
    while t < t1:
        ch = chords[k % len(chords)]
        dur = min(bar, t1 - t)
        for n in ch:
            m.add(pad(mtof(n - 12), dur + 0.6, bright), t, -16)
        if box:
            pat = [ch[0] + 12, ch[1] + 12, ch[2] + 12, ch[1] + 24, ch[2] + 12, ch[0] + 24, ch[1] + 12, ch[2] + 12]
            for j in range(0, 8, sparse):
                tt = t + j * beat / 2
                if tt < t1:
                    m.add(musicbox(mtof(pat[j] + oct_)), tt, -9 - (j % 2) * 3)
        t += bar
        k += 1
    return m.buf


def tak(d=0.09):
    t = t_(d)
    return lowpass_fast(rng.standard_normal(len(t)), 2200) * np.exp(-t * 60) + np.sin(2 * np.pi * 180 * t) * np.exp(-t * 50) * .6


def knock(d=0.25):
    t = t_(d)
    return (np.sin(2 * np.pi * 210 * t) + .5 * np.sin(2 * np.pi * 470 * t)) * np.exp(-t * 35) + lowpass_fast(rng.standard_normal(len(t)), 1500) * np.exp(-t * 80) * .6


def hiss(d=1.2):
    t = t_(d)
    return lowpass_fast(rng.standard_normal(len(t)), 5000) * np.exp(-t * 2.2) * np.minimum(1, t / .05)


def shimmer(d=3.0):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * mtof(n) * t) * np.exp(-((t - o) * 3) ** 2 * 0) * np.exp(-np.maximum(0, t - o) * 1.6) * (t > o)
            for n, o in [(84, 0), (88, .12), (91, .24), (96, .36), (100, .5)])
    return x


def subdrop(d=2.0):
    t = t_(d)
    f = 90 * np.exp(-t * 1.6) + 28
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 0.9) * np.minimum(1, t / .02)


# ---------- music ----------
Ab = [56, 60, 63]; Fm = [53, 56, 60]; Db = [49, 53, 56]; Eb = [51, 55, 58]
Cm = [48, 51, 55]; Bbm = [46, 49, 53]
music = np.zeros(int(total * SR) + SR)
music += score(0, L(13), [Ab, Fm, Db, Eb], bright=0.6)                       # cosy, curious
music += score(L(13), L(25, 1.0), [Fm, Db, Cm, Bbm], sparse=2, bright=0.3)   # something is wrong
music += score(L(27), L(32), [Db, Ab, Eb, Fm], box=True, sparse=2, bright=0.9, oct_=12) * 0.9  # the stars
music += score(L(33, 0.5), L(39), [Fm, Fm, Db, Cm], box=False, bright=0.2)  # footprints (pads only)
music += score(L(39), L(42), [Fm, Db, Ab, Eb], sparse=2, bright=0.3)        # the warning
g = np.ones(len(music))


def gate(a, b, depth_db, fade=0.3):
    global g
    m = Mix(total)
    m.buf = np.zeros(len(g))
    g *= m.duck(a, b, depth_db, fade)


gate(L(14, -0.2), L(15, 0.5), -40, 0.25)   # "It stopped." -> silence
gate(L(25, 0.9), L(27, 0.0), -60, 0.25)    # near-silence before the reveal
gate(L(32, 0.3), L(33, 0.6), -60, 0.1)     # twist: music stops
music *= g

# ---------- train rhythm (stops when the train stops) ----------
fx = Mix(total)
bpm_tak = 0.42
t = 0.0
while t < L(14, 0.25):
    slow = 1 + 3 * max(0, (t - L(13, 0.8)) / (L(14, 0.25) - L(13, 0.8)))
    fx.add(tak(), t, -20)
    fx.add(tak(), t + 0.13 * slow, -23)
    t += bpm_tak * slow
fx.add(hiss(1.6), L(14, 0.1), -10)          # brakes
fx.add(creak(1.2), L(14, 0.0), -12)

# ---------- SFX map ----------
fx.add(whoosh(1.0), 0.0, -2)                # HOOK vertigo
fx.add(boom(1.4, 55), 0.05, -8)
fx.add(whoosh(0.6), L(1), -12)
for k in range(3):
    fx.add(pop(), L(2, k * durs[2] / 3), -10)  # kitchen / school / sock library
fx.add(whoosh(0.5, up=False), L(4), -16)
fx.add(chime(1.0), L(6, 0.4), -10)          # nine carriages long (ding)
for k in range(4):
    fx.add(click(), L(7, 0.3 + k * 0.4), -18)  # Pell's footsteps
fx.add(click(), L(8, durs[8] * 0.5), -4)    # punch on nothing
fx.add(pop(), L(8, durs[8] * 0.52), -10)
fx.add(chime(1.0), L(10, 0.1), -12)         # the rule
fx.add(pop(), L(12, 0.1), -8)               # subscribe pill
fx.add(whoosh(0.8), L(13), -10)
fx.add(boom(1.6, 45), L(15, 0.0), -10)
fx.add(whoosh(0.7), L(18), -12)
for k in range(3):
    fx.add(click(), L(19, 0.2 + k * 0.25), -20)  # knitting needles
fx.add(click(), L(19, durs[19] * 0.6), -8)      # punch
for k in range(6):
    fx.add(click(), L(20, k * 0.5), -16)        # walking forward
fx.add(whoosh(0.6), L(20, 1.1), -16)
fx.add(whoosh(0.6), L(20, 2.2), -16)
fx.add(chime(1.0), L(23, 0.0), -14)
for x in (0.15, 0.38, 0.61):
    fx.add(knock(), L(24, x), -2)               # three knocks
fx.add(creak(1.6), L(25, 0.3), -4)              # door
fx.add(heartbeat(), L(26, 0.1), -6)
fx.add(boom(2.4, 42), L(27, 0.0), 0)            # REVEAL
fx.add(whoosh(1.2), L(26, 0.5), -4)
fx.add(shimmer(3.0), L(27, 0.05), -6)
for k in range(3):
    fx.add(pop(), L(28, k * durs[28] / 3), -14)
fx.add(shimmer(2.5), L(30, 0.4), -10)
fx.add(subdrop(2.2), L(32, 0.2), 0)             # TWIST
for k in range(4):
    fx.add(heartbeat(), L(33, 0.2 + k * 0.8), -6)
for k in range(4):
    fx.add(click(), L(34, 0.2 + k * 0.75), -10)  # one step, another step...
fx.add(heartbeat(), L(36, 0.2), -3)
fx.add(boom(1.6, 50), L(36, 0.15), -8)
fx.add(whoosh(0.9), L(37), -12)
fx.add(chime(1.4), L(38, 0.2), -8)              # the ticket
fx.add(whoosh(1.0, up=False), L(39), -10)       # loop line
fx.add(boom(2.6, 40), L(41, durs[41] - 0.2), 0)  # final low boom
fx.add(pop(), L(42, 0.05), -6)                  # subscribe button pops in
fx.add(click(), L(42, durs[42] * 0.55), 0)      # pressed
fx.add(jingle(2.6), L(42, durs[42] * 0.55), 0)

# ---------- mix ----------
voice, vsr = sf.read(HERE / "voice.mp3")
if voice.ndim > 1:
    voice = voice.mean(axis=1)
voice = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
n = len(music)
v = np.zeros(n)
v[:min(n, len(voice))] = voice[:n]
envv = np.convolve(np.abs(v), np.ones(int(.15 * SR)) / int(.15 * SR), mode="same")
duck = 1 - 0.6 * np.clip(envv / (envv.max() + 1e-9) * 4, 0, 1)   # ~-8 dB under the voice
fxb = fx.buf[:n]
mix = v + music / (np.abs(music).max() + 1e-9) * 0.2 * duck + fxb / (np.abs(fxb).max() + 1e-9) * 0.6
mix = np.tanh(mix * 1.1) * 0.9
sf.write(HERE / "mix.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                "-ar", "48000", "-b:a", "192k", str(HERE / "mix.mp3")], check=True)
(HERE / "mix.wav").unlink()
print(f"✅ mix.mp3 ({total:.1f}s)")
