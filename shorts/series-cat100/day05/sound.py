"""Day 5 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.buf *= music.duck(L(9, 0.0), L(10, 0.0), depth_db=-34, fade=0.4)   # silence before the eyes
music.add(chime(3.0), L(8, 0.1), -3)                   # the note
music.add(jingle(2.6), L(11, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 5 stamp
fx.add(pop(), L(0, 1.4), -6)                           # "YOU CHOSE" badge
fx.add(clang(0.9), L(1, 0.2), -6)                      # tile cracks
fx.add(whoosh(0.5), L(1, 0.3), -6)
fx.add(boom(1.2, 110), L(1, 1.2), -10)                 # tile hits the street
for k in range(4):
    fx.add(groan(2.0, 70 + k * 8, dist=.6), L(2, k * .3), -5)
fx.add(sting(2.4), L(2, 0.0), -5)
fx.add(chime(1.4), L(4, 0.05), -10)                    # CAT FACT
for k in range(4):
    fx.add(leap(), L(5, 0.2 + k * 0.7), -7)
fx.add(pop(0.4), L(5, 3.0), -4)                        # Biscuit squeezes in
fx.add(creak(1.2), L(6, 0.4), -10)                     # attic boards
for k in range(3):
    fx.add(heartbeat(), L(9, 0.8 + k * 0.72), -2)
fx.add(boom(2.0, 50), L(10, 0.0), -6)                  # A/B card
fx.add(click(), L(11, 1.1), 0)
fx.add(bell(1.4, 2100), L(11, 1.6), -5)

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
