"""Day 11 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import (SR, Mix, bell, boom, chime, clang, click, creak, drone, footstep, groan, heartbeat, leap,  # noqa: E402,F401
                     jingle, pop, sting, tummy, whoosh)

durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = sum(durs) + 0.6
L = lambda i, dt=0.0: starts[i] + dt  # noqa: E731

music = Mix(total)
music.add(drone(L(11), root=49.0), 0, -4)
music.buf *= music.duck(L(1, 0.0), L(2, 2.8), depth_db=-20, fade=0.3)      # creep while it turns
music.buf *= music.duck(L(10, 0.5), L(11, 0.0), depth_db=-34, fade=0.15)   # silence before the bump
music.add(chime(3.0), L(5, 0.3), -6)                   # relief: pushing off
music.add(chime(3.0), L(7, 0.1), -8)                   # the cat fact
music.add(jingle(2.6), L(12, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 11 stamp
fx.add(pop(), L(0, 0.55), -6)
fx.add(whoosh(1.4), L(0, 0.8), -14)                    # waves
fx.add(groan(2.2, 66, dist=.5), L(1, 0.4), -6)         # it turns
fx.add(heartbeat(), L(1, 1.6), -4)
for k in range(3):
    fx.add(footstep(), L(2, 0.2 + k * 0.4), -16)       # Biscuit runs to the bucket
fx.add(pop(), L(2, 1.6), -8)                           # colander off
fx.add(clang(1.4), L(2, 2.75), 2)                      # CLANG!
fx.add(clang(0.9), L(2, 3.2), -4)
for k in range(4):
    fx.add(footstep(heavy=2.0), L(3, 0.2 + k * 0.45), -8)   # it lurches along the pier
fx.add(groan(1.6, 70, dist=.4), L(3, 0.6), -6)
fx.add(sting(2.2), L(3, 1.9), -4)
fx.add(boom(1.6, 50), L(3, 2.6), -2)                   # SPLASH
fx.add(whoosh(1.0, up=False), L(3, 2.5), -2)
fx.add(whoosh(0.8), L(4, 0.1), -14)                    # bubbles
for k in range(4):
    fx.add(leap(), L(5, 0.15 + k * 0.22), -10)         # into the boat
fx.add(creak(1.2), L(5, 1.4), -10)                     # push off
fx.add(pop(), L(5, 3.4), -8)                           # colander back on
fx.add(chime(0.4), L(6, 0.6), -12)                     # ear twitch
fx.add(chime(1.4), L(7, 0.05), -10)                    # CAT FACT
fx.add(chime(2.0), L(8, 0.2), -14)                     # the (very high) whistle, as a hint
fx.add(heartbeat(), L(9, 0.6), -6)
fx.add(boom(1.6, 45), L(10, 0.9), 2)                   # BUMP from below
fx.add(creak(1.0), L(10, 1.0), -4)
fx.add(sting(2.0), L(10, 0.9), -4)
fx.add(boom(2.0, 50), L(11, 0.0), -6)                  # A/B card
fx.add(click(), L(12, 1.1), 0)
fx.add(bell(1.4, 2100), L(12, 1.6), -5)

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
