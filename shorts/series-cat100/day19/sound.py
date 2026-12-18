"""Day 19 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.buf *= music.duck(L(2, 1.2), L(4, 0.3), depth_db=-30, fade=0.08)     # silence for the CLANG + loom
music.buf *= music.duck(L(8, 1.8), L(9, 0.0), depth_db=-30, fade=0.1)      # silence for the green-arm reveal
music.add(chime(3.0), L(5, 0.1), -8)                   # release: paw-pad fact
music.add(chime(2.2), L(6, 0.5), -10)                  # humming upstairs
music.add(jingle(2.4), L(10, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 19 stamp
fx.add(pop(), L(0, 0.55), -6)
fx.add(creak(1.0), L(0, 1.4), -8)                      # the front door creaks wider
for k in range(4):
    fx.add(footstep(0.4, 0.4), L(1, 0.3 + k * 0.5), -18)   # soft paws into the hall
fx.add(groan(2.2, 60), L(1, 2.6), -12)                 # something in the kitchen
for k in range(3):
    fx.add(leap(), L(2, 0.2 + k * 0.4), -12)           # Biscuit bounds for his bowl
fx.add(clang(1.2), L(2, 1.4), 2)                       # CLANG
fx.add(sting(2.0), L(2, 2.1), -2)
fx.add(groan(1.6, 70), L(2, 2.2), -5)                  # Shambler lurches out
fx.add(footstep(0.5, 1.0), L(2, 2.6), -8)
fx.add(footstep(0.5, 1.0), L(2, 3.2), -8)
fx.add(heartbeat(), L(3, 0.0), -3)
for k in range(5):
    fx.add(footstep(0.5, 1.0), L(4, 0.3 + k * 0.5), -10)   # it shuffles past
fx.add(groan(1.8, 66), L(4, 1.0), -12)
fx.add(whoosh(0.5), L(4, 3.0), -12)                    # tiptoe away
fx.add(boom(1.0, 90), L(6, 0.0), -16)                  # tilt up
fx.add(creak(0.8), L(7, 0.2), -12)                     # door nudged open
fx.add(heartbeat(), L(8, 1.6), -4)
fx.add(sting(1.8), L(8, 3.2), -2)                      # "her arm was green"
fx.add(boom(2.0, 50), L(9, 0.0), -6)                   # A/B card
fx.add(click(), L(10, 1.1), 0)
fx.add(bell(1.4, 2100), L(10, 1.6), -5)

# a soft hummed melody under the upstairs lines (pure sine voice, low)
def hum(notes, d=0.5):
    out = []
    for f in notes:
        n = int(d * SR); tt = np.arange(n) / SR
        out.append(np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / d) ** 2 * (1 + 0.3 * np.sin(2 * np.pi * 5 * tt)))
    return np.concatenate(out) * 0.4
fx.add(hum([392, 440, 392, 330, 349, 392, 330, 294] * 2, 0.55), L(6, 0.4), -14)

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
