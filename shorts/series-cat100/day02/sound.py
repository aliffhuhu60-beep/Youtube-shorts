"""Day 2 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import (SR, Mix, bell, boom, chime, click, creak, drone, footstep, groan, heartbeat,  # noqa: E402
                     jingle, pop, sting, tummy, whoosh)

durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = sum(durs) + 0.6
L = lambda i, dt=0.0: starts[i] + dt  # noqa: E731

music = Mix(total)
music.add(drone(L(14), root=46.25), 0, -4)
music.buf *= music.duck(L(9, 0.8), L(12, 0.1), depth_db=-36, fade=0.5)   # near silence for the stare-down
music.add(jingle(2.6), L(14, 0.2), 2)                                    # bright subscribe sting

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 2 stamp
fx.add(pop(), L(0, 1.4), -6)                           # "YOU CHOSE A" badge
fx.add(whoosh(0.5), L(1, -0.2), -8)                    # dive under the bed
fx.add(pop(), L(2, 0.5), -4)                           # Biscuit gets stuck
fx.add(creak(1.4), L(4, 0.0), -3)                      # front door
for k in range(4):                                     # dragging footsteps
    fx.add(footstep(), L(5, 0.05 + k * 0.62), -3)
fx.add(chime(1.4), L(7, 0.05), -10)                    # CAT FACT
for k in range(3):
    fx.add(footstep(heavy=.8), L(8, 0.3 + k * 0.7), -5)
fx.add(footstep(heavy=1.3), L(9, 0.4), -1)             # stops next to the tail
for k in range(4):
    fx.add(heartbeat(), L(9, 1.2 + k * 0.7), -2)
fx.add(tummy(1.5), L(11, 0.2), -1)                     # the growl
fx.add(whoosh(0.4, up=False), L(12, 0.0), -4)
fx.add(sting(2.6), L(12, 0.15), -2)                    # the shambler bends down
fx.add(groan(1.8, 82), L(12, 0.3), -4)
fx.add(boom(2.0, 50), L(13, 0.0), -6)                  # A/B card
fx.add(click(), L(14, 1.9), 0)                         # paw presses SUBSCRIBE
fx.add(bell(1.6, 2100), L(14, 2.6), -5)                # notification bell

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
