"""Day 13 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(drone(L(9), root=38.9), 0, -4)
music.buf *= music.duck(L(2, 1.5), L(5, 0.0), depth_db=-30, fade=0.3)      # darkness after the slam: near-silence
music.buf *= music.duck(L(8, 0.0), L(9, 0.0), depth_db=-22, fade=0.2)      # the footsteps
music.add(chime(3.0), L(5, 0.1), -8)                   # release: the whiskers
music.add(chime(2.0), L(7, 2.6), -8)                   # the circled street
music.add(jingle(2.6), L(10, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 13 stamp
fx.add(pop(), L(0, 0.55), -6)
fx.add(creak(0.8), L(1, 0.1), -8)                      # the door swings to
for k in range(3):
    fx.add(creak(0.3), L(1, 1.0 + k * 0.5), -14)       # flap, flap, flap
fx.add(creak(0.5), L(1, 3.0), -6)                      # Biscuit wedged in the flap
fx.add(tummy(), L(1, 3.3), -10)
fx.add(pop(), L(2, 0.1), 0)                            # POP!
fx.add(leap(), L(2, 0.15), -6)
fx.add(boom(1.8, 50), L(2, 1.6), 2)                    # SLAM
fx.add(click(), L(2, 2.3), 0)                          # click. locked.
for k in range(2):
    fx.add(heartbeat(), L(3, 0.05 + k * 0.55), -2)     # [pause] darkness
fx.add(heartbeat(), L(4, 0.6), -10)
fx.add(whoosh(1.2, up=False), L(5, 0.6), -16)          # the draft
fx.add(whoosh(1.6), L(6, 0.4), -14)
for k in range(4):
    fx.add(footstep(0.3, 0.3), L(6, 1.2 + k * 0.45), -18)   # soft paws on the stairs
fx.add(sting(2.0), L(7, 2.6), -8)                      # their own street
for k in range(4):
    fx.add(footstep(0.6, 1.6), L(8, 0.5 + k * 0.75), 0)     # THUD ... THUD
fx.add(groan(1.6, 80), L(8, 2.4), -8)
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
