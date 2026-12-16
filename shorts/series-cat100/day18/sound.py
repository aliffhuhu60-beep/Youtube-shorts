"""Day 18 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
    x = np.random.default_rng(18).standard_normal(n)
    x = x - lowpass_fast(x, 2500)
    e = np.minimum(1, np.arange(n) / (0.04 * SR)) * np.exp(-np.arange(n) / (0.6 * SR))
    return x * e * 0.6


def rattle(d=1.0):
    """Door rattling in its frame: fast irregular knocks."""
    n = int(d * SR)
    out = np.zeros(n)
    r = np.random.default_rng(5)
    for k in np.cumsum(r.uniform(0.04, 0.11, 30)):
        i = int(k * SR)
        if i >= n - 2000:
            break
        out[i:i + 2000] += lowpass_fast(r.standard_normal(2000), 900) * np.exp(-np.arange(2000) / 300) * r.uniform(.5, 1)
    return out


def sniff(d=0.35, seed=1):
    """A short nasal sniff: noise burst with a rising band."""
    n = int(d * SR)
    x = np.random.default_rng(seed).standard_normal(n)
    x = lowpass_fast(x, 2200) - lowpass_fast(x, 500)
    return x * np.sin(np.pi * np.arange(n) / n) ** 2 * 0.8


music = Mix(total)
music.add(drone(L(9), root=43.65), 0, -4)
music.buf *= music.duck(L(2, 0.0), L(4, 0.2), depth_db=-30, fade=0.08)     # silence for the BANG + loom
music.buf *= music.duck(L(6, 2.4), L(7, 0.8), depth_db=-30, fade=0.1)      # silence for the sniff
music.add(chime(3.0), L(5, 0.1), -8)                   # release: whisker fact
music.add(chime(2.2), L(7, 0.9), -9)                   # "dinner time!"
music.add(jingle(2.4), L(10, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 18 stamp
fx.add(pop(), L(0, 0.55), -6)
for k in range(4):
    fx.add(footstep(0.4, 0.4), L(1, 0.4 + k * 0.45), -16)   # little paws up the path
fx.add(rattle(1.6), L(1, 2.6), -6)                     # the door is moving
fx.add(boom(1.2, 80), L(2, 0.1), 2)                    # BANG
fx.add(clang(1.0), L(2, 0.12), -6)
fx.add(sting(2.0), L(2, 0.15), -2)
for k in range(3):
    fx.add(groan(1.4, 64 + k * 12), L(2, 0.5 + k * 0.3), -7)
    fx.add(footstep(0.5, 1.0), L(2, 1.4 + k * 0.6), -8)
fx.add(heartbeat(), L(3, 0.0), -3)
fx.add(hiss(1.0), L(3, 0.3), -6)
fx.add(whoosh(0.5), L(4, 0.0), -8)                     # whip-pan
for k, dt in enumerate([0.6, 1.4, 2.2]):
    fx.add(leap(), L(4, dt), -8)                       # dives under the porch
fx.add(leap(), L(4, 3.0), -8)
fx.add(tummy(1.2), L(4, 3.7), -4)                      # Biscuit wedges in
fx.add(creak(0.8), L(4, 3.8), -8)
fx.add(groan(2.0, 70), L(6, 0.3), -10)                 # a Shambler shuffles over
for k in range(3):
    fx.add(sniff(0.35, k), L(6, 2.6 + k * 0.6), 0)     # sniff... sniff...
fx.add(sting(1.4), L(6, 3.2), -6)
fx.add(bell(0.8, 1400), L(7, 0.8), -14)                # "dinner time!" (a dinner bell)
for k in range(3):
    fx.add(footstep(0.5, 1.0), L(7, 1.6 + k * 0.6), -10)
fx.add(creak(1.2), L(7, 4.0), -6)                      # the door swings shut
fx.add(clang(0.8), L(8, 1.0), -16)                     # bowls on the sill
fx.add(clang(0.8), L(8, 1.5), -16)
fx.add(clang(0.8), L(8, 2.0), -16)
fx.add(clang(0.8), L(8, 2.5), -16)
fx.add(sting(1.6), L(8, 2.6), -4)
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
