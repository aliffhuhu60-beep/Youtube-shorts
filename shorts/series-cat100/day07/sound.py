"""Day 7 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(drone(L(10), root=46.25), 0, -4)
music.buf *= music.duck(L(1, 0.0), L(2, 0.0), depth_db=-18, fade=0.3)    # creep: music down
music.buf *= music.duck(L(2, -0.4), L(2, 0.9), depth_db=-34, fade=0.15)  # silence before the CRACK
music.buf *= music.duck(L(8, -0.2), L(11, 0.0), depth_db=-30, fade=0.4)  # the beam stops: hush to the cliffhanger
music.add(chime(3.0), L(6, 0.1), -6)                   # release after the danger
music.add(jingle(2.6), L(12, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 7 stamp
fx.add(pop(), L(0, 0.55), -6)                          # "YOU CHOSE" badge
for b in [0.2, 1.3, 2.4, 3.5, 4.4, 5.1, 5.6]:          # the hatch thumping, faster and louder
    fx.add(boom(0.7, 85), b, -14 + b * 1.6)
for k in range(3):
    fx.add(footstep(), L(1, 0.2 + k * 0.5), -18)       # Bean's tiny steps
fx.add(bell(1.2, 2100), L(1, 2.0), -6)                 # bell comes off the collar
fx.add(clang(0.4), L(1, 2.45), -14)                    # bell lands on the floor
fx.add(boom(1.6, 55), L(2, 0.0), 3)                    # CRACK: hatch bursts
fx.add(clang(0.8), L(2, 0.05), -3)
fx.add(sting(2.4), L(2, 0.0), -4)
fx.add(creak(1.0), L(2, 0.5), -8)                      # lid lands
fx.add(groan(2.4, 70, dist=.4), L(3, 0.0), -2)         # the Shambler groans
fx.add(leap(), L(4, 0.8), -6)                          # the stranger leaps
fx.add(bell(0.8, 2100), L(4, 1.0), -10)
fx.add(whoosh(0.7), L(4, 0.9), -8)
for k in range(3):                                     # ring, ring, ring (outside, moving away)
    fx.add(bell(1.0, 2100), L(5, 0.05 + k * 0.55), -4 - k * 3)
fx.add(groan(2.0, 64, dist=.8), L(5, 1.6), -8)         # the Shambler turns away
fx.add(creak(1.4), L(5, 2.4), -10)                     # and sinks down the ladder
fx.add(chime(1.4), L(6, 0.05), -10)                    # CAT FACT
fx.add(whoosh(1.0), L(8, 0.2), -8)                     # the beam sweeps...
fx.add(sting(1.8), L(8, 1.7), -6)                      # ...and stops on them
for b in [0.55, 1.25, 1.95]:                           # three blinks
    fx.add(chime(0.5), L(9, b), -8)
for k in range(2):
    fx.add(heartbeat(), L(10, 0.1 + k * 0.62), -2)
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
