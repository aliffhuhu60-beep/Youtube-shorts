"""Day 14 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
    x = np.random.default_rng(14).standard_normal(n)
    x = x - lowpass_fast(x, 2500)
    e = np.minimum(1, np.arange(n) / (0.04 * SR)) * np.exp(-np.arange(n) / (0.6 * SR))
    return x * e * 0.6


music = Mix(total)
music.add(drone(L(9), root=38.9), 0, -4)
music.buf *= music.duck(L(1, 0.0), L(2, 0.5), depth_db=-26, fade=0.3)      # creep: the eyes rise (near-silence)
music.buf *= music.duck(L(3, 0.0), L(4, 0.0), depth_db=-30, fade=0.1)      # frozen stand-off
music.buf *= music.duck(L(8, 0.0), L(9, 0.0), depth_db=-30, fade=0.1)      # silence before the click
music.add(chime(3.0), L(5, 0.1), -8)                   # release: the jump fact
music.add(chime(2.0), L(7, 0.4), -8)                   # the address tag
music.add(jingle(2.4), L(10, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 14 stamp
fx.add(pop(), L(0, 0.55), -6)
for k in range(3):
    fx.add(footstep(0.3, 0.3), L(0, 0.4 + k * 0.5), -16)    # Biscuit steps forward
fx.add(heartbeat(), L(1, 0.4), -6)
fx.add(heartbeat(), L(1, 1.0), -6)
fx.add(groan(2.2, 70), L(1, 1.6), -10)                 # something in the stairwell
fx.add(sting(2.0), L(2, 0.0), -2)                      # SHAMBLER!
fx.add(whoosh(0.6), L(2, 0.1), -6)                     # the lunge
fx.add(hiss(1.6), L(2, 2.1), -2)                       # Biscuit puffs up
for k in range(2):
    fx.add(heartbeat(), L(3, 0.05 + k * 0.45), -2)     # [pause] stand-off
fx.add(whoosh(0.5, up=False), L(4, 0.25), -2)          # the swipe
fx.add(leap(), L(4, 0.75), -4)                         # hop 1
fx.add(leap(), L(4, 1.95), -4)                         # hop 2
fx.add(footstep(0.3, 0.4), L(4, 2.5), -10)
fx.add(groan(1.4, 90), L(4, 2.8), -12)
fx.add(bell(0.6, 3200), L(6, 1.4), -16)                # the keys glint
fx.add(click(), L(8, 0.9), 2)                          # CLICK
fx.add(boom(2.4, 40), L(8, 0.95), 0)                   # the lamp roars on
fx.add(whoosh(1.6), L(8, 1.0), -6)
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
