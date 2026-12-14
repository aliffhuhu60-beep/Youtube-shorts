"""Day 17 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import (SR, Mix, bell, boom, chime, clang, click, creak, drone, footstep, groan, heartbeat, leap,  # noqa: E402,F401
                     jingle, lowpass_fast, pop, sting, tummy, whoosh)

durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = sum(durs) + 0.6
L = lambda i, dt=0.0: starts[i] + dt  # noqa: E731

def hiss(d=1.2):
    """Cat hiss: band-passed noise with a quick attack and a slow fade."""
    n = int(d * SR)
    x = np.random.default_rng(16).standard_normal(n)
    x = x - lowpass_fast(x, 2500)
    e = np.minimum(1, np.arange(n) / (0.04 * SR)) * np.exp(-np.arange(n) / (0.6 * SR))
    return x * e * 0.6


def splash(d=1.4):
    """Big splash: a low thump plus a bright noise spray that fades out."""
    n = int(d * SR)
    r = np.random.default_rng(17)
    x = r.standard_normal(n)
    spray = (x - lowpass_fast(x, 1800)) * np.exp(-np.arange(n) / (0.35 * SR))
    body = lowpass_fast(r.standard_normal(n), 400) * np.exp(-np.arange(n) / (0.18 * SR)) * 3
    return (spray * 0.7 + body) * np.minimum(1, np.arange(n) / (0.01 * SR))


def mew(d=0.45, f0=900):
    """Kitten mew: a rising-then-falling sine glide with a soft vibrato."""
    tt = np.arange(int(d * SR)) / SR
    f = f0 + 500 * np.sin(np.pi * tt / d) + 20 * np.sin(2 * np.pi * 7 * tt)
    ph = 2 * np.pi * np.cumsum(f) / SR
    e = np.sin(np.pi * tt / d) ** 1.5
    return (np.sin(ph) + 0.3 * np.sin(2 * ph)) * e * 0.6


def static(d=1.0, seed=3):
    """Radio static: band-passed crackly noise."""
    n = int(d * SR)
    x = np.random.default_rng(seed).standard_normal(n)
    x = lowpass_fast(x, 3500) - lowpass_fast(x, 900)
    crack = (np.random.default_rng(seed + 1).random(n) > 0.997) * 3.0
    e = np.minimum(1, np.arange(n) / (0.03 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.1 * SR))
    return (x * 0.5 + crack) * e


music = Mix(total)
music.add(drone(L(9), root=41.2), 0, -4)
music.buf *= music.duck(L(2, 0.3), L(4, 0.4), depth_db=-30, fade=0.1)      # silence for the fall + splash
music.buf *= music.duck(L(8, 0.0), L(9, 0.0), depth_db=-30, fade=0.1)      # silence for the second voice
music.add(chime(3.0), L(6, 0.1), -8)                   # release: the voice fact
music.add(chime(2.0), L(7, 1.4), -10)                  # warm memory: dinner time
music.add(jingle(2.4), L(10, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 17 stamp
fx.add(pop(), L(0, 0.55), -6)
fx.add(creak(1.2), L(0, 1.6), -12)                     # boat rocking at the landing
fx.add(click(), L(1, 0.5), -4)                         # talk button
fx.add(mew(0.5), L(1, 1.1), -2)                        # MEW!
fx.add(static(0.8, 5), L(1, 1.7), -14)
for k in range(3):
    fx.add(groan(1.4, 60 + k * 14), L(1, 2.2 + k * 0.3), -10)   # up the tower, heads turn
fx.add(groan(1.6, 70), L(2, 0.4), -6)                  # the Shambler leans over
fx.add(whoosh(1.4, up=False), L(2, 2.0), -2)           # it FALLS
fx.add(sting(2.0), L(2, 2.2), -2)
fx.add(splash(1.6), L(3, 0.0), 0)                      # SPLASH (in the pause)
fx.add(heartbeat(), L(3, 0.4), -4)
fx.add(whoosh(0.5), L(4, 0.0), -8)                     # whip-pan
fx.add(creak(1.0), L(4, 2.2), -8)                      # Sage shoves off
fx.add(static(1.2, 7), L(5, 0.2), -12)                 # the radio wakes
fx.add(static(0.5, 9), L(6, 4.3), -18)
fx.add(leap(), L(7, 0.2), -10)                         # ears shoot up
fx.add(static(0.9, 11), L(8, 0.0), -6)                 # the second voice cuts in
fx.add(sting(1.4), L(8, 0.9), -4)
fx.add(chime(0.6), L(8, 2.4), -10)                     # the far light blinks
fx.add(boom(2.0, 50), L(9, 0.0), -6)                   # A/B card
fx.add(click(), L(10, 1.1), 0)
fx.add(bell(1.4, 2100), L(10, 1.6), -5)

voice, vsr = sf.read(HERE / "voice.mp3")
if voice.ndim > 1:
    voice = voice.mean(axis=1)
voice = np.interp(np.arange(int(len(voice) * SR / vsr)) / SR, np.arange(len(voice)) / vsr, voice)
n = len(music.buf)
v = np.zeros(n)
v[:min(n, len(voice))] = voice[:n]
env = np.convolve(np.abs(v), np.ones(int(.15 * SR)) / int(.15 * SR), mode="same")
duck = 1 - 0.55 * np.clip(env / (env.max() + 1e-9) * 4, 0, 1)
mix = v + music.buf / (np.abs(music.buf).max() + 1e-9) * 0.17 * duck + fx.buf / (np.abs(fx.buf).max() + 1e-9) * 0.55
mix = np.tanh(mix * 1.1) * 0.9
sf.write(HERE / "mix.wav", mix.astype(np.float32), SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5",
                "-b:a", "192k", str(HERE / "mix.mp3")], check=True)
(HERE / "mix.wav").unlink()
print(f"✅ mix.mp3 ({total:.1f}s)")
