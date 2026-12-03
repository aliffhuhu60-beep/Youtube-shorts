"""Day 9 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(drone(L(11), root=46.25), 0, -4)
music.buf *= music.duck(L(2, 0.0), L(3, 0.9), depth_db=-30, fade=0.2)      # hush on the loose tile, silence before CRASH
music.buf *= music.duck(L(9, 0.0), L(11, 0.0), depth_db=-26, fade=0.4)     # the too-quiet street
music.add(chime(3.0), L(6, 0.1), -6)                   # release: the cat fact
music.add(jingle(2.6), L(12, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 9 stamp
fx.add(pop(), L(0, 0.55), -6)
fx.add(creak(0.8), L(0, 0.3), -12)                     # window hinge
for k in range(5):
    fx.add(footstep(), L(1, 0.2 + k * 0.55), -18)      # soft paws on the tiles
fx.add(groan(2.2, 66, dist=.7), L(1, 1.6), -14)        # the crowd below
fx.add(creak(0.6), L(2, 0.2), -6)                      # the tile shifts
fx.add(heartbeat(), L(2, 0.9), -4)
fx.add(whoosh(0.8), L(3, 0.0), -6)                     # it slides...
fx.add(boom(1.4, 70), L(3, 0.9), 0)                    # ...CRASH
fx.add(clang(0.6), L(3, 0.9), -2)
fx.add(sting(2.4), L(3, 0.9), -4)
fx.add(groan(2.4, 70, dist=.4), L(4, 0.0), -2)
fx.add(whoosh(1.2, up=False), L(5, 0.6), -8)           # the stranger slides down
fx.add(chime(1.4), L(6, 0.05), -10)                    # CAT FACT
for k in range(3):
    fx.add(whoosh(0.5, up=False), L(7, 0.2 + k * 0.4), -12)
fx.add(creak(1.2), L(7, 2.3), -6)                      # Biscuit, stuck
fx.add(creak(0.8), L(8, 0.3), -4)                      # the pipe bends
fx.add(clang(1.2), L(8, 0.9), 0)                       # BONK — into the bin
fx.add(pop(), L(8, 1.0), -4)
fx.add(footstep(), L(9, 0.6), -14)
fx.add(bell(1.0, 2100), L(10, 0.6), -6)                # the bell, dropped under the sign
fx.add(heartbeat(), L(10, 1.6), -4)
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
