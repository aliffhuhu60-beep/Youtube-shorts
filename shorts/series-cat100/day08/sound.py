"""Day 8 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(drone(L(12), root=49.0), 0, -4)
music.buf *= music.duck(L(4, 1.0), L(4, 1.25), depth_db=-34, fade=0.12)    # silence before the street turns
music.buf *= music.duck(L(9, -0.2), L(12, 0.0), depth_db=-28, fade=0.4)    # hush for the stranger
music.add(chime(3.0), L(7, 0.1), -6)                   # release: the cat fact
music.add(jingle(2.6), L(13, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 8 stamp
fx.add(pop(), L(0, 0.55), -6)                          # "BISCUIT DECIDED" badge
fx.add(whoosh(0.5), L(1, 0.0), -10)                    # gag zoom
fx.add(creak(0.5), L(1, 0.6), -14)                     # zip of the backpack
fx.add(pop(), L(1, 1.6), -8)                           # out comes the flashlight
fx.add(footstep(), L(2, 0.4), -12)                     # Biscuit plops down
for b in [1.0, 1.55, 2.1]:                             # click, click, click
    fx.add(click(), L(2, b - 0.05), 0)
for b in [0.9, 1.6, 2.3]:                              # the lighthouse answers
    fx.add(chime(0.5), L(3, b), -8)
fx.add(sting(2.4), L(4, 1.25), -3)                     # every Shambler turns
fx.add(boom(1.4, 55), L(4, 1.25), 0)
fx.add(groan(2.6, 70, dist=.5), L(4, 1.6), -4)
fx.add(groan(1.6, 62, dist=.7), L(5, 0.0), -2)
fx.add(whoosh(0.6), L(6, 0.0), -8)                     # whip-pan
fx.add(whoosh(0.5, up=False), L(6, 0.4), -10)          # everyone ducks
fx.add(chime(1.4), L(7, 0.05), -10)                    # CAT FACT
for k in range(6):                                     # shuffling in from both sides
    fx.add(footstep(heavy=1.6), L(8, 0.2 + k * 0.45), -16)
fx.add(groan(2.0, 66, dist=.8), L(8, 0.8), -12)
for k in range(3):                                     # scratch at the glass
    fx.add(creak(0.25), L(9, 0.15 + k * 0.18), -6)
fx.add(sting(1.8), L(9, 0.1), -6)
fx.add(bell(0.9, 2100), L(10, 0.3), -10)               # Bean's bell, in its mouth
fx.add(heartbeat(), L(10, 0.6), -4)
fx.add(leap(), L(11, 0.1), -8)
fx.add(heartbeat(), L(11, 1.2), -4)
fx.add(boom(2.0, 50), L(12, 0.0), -6)                  # A/B card
fx.add(click(), L(13, 1.1), 0)
fx.add(bell(1.4, 2100), L(13, 1.6), -5)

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
