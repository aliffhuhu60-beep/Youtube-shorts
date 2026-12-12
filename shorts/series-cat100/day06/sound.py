"""Day 6 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.buf *= music.duck(L(1, 0.0), L(2, 0.4), depth_db=-20, fade=0.3)    # creep: music down
music.buf *= music.duck(L(3, -0.3), L(3, 1.0), depth_db=-34, fade=0.15)  # silence before the BANG
music.buf *= music.duck(L(10, 0.0), L(11, 0.0), depth_db=-30, fade=0.4)  # cliffhanger hush
music.add(chime(3.0), L(9, 0.1), -3)                   # the lighthouse
music.add(jingle(2.6), L(12, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 6 stamp
fx.add(pop(), L(0, 0.55), -6)                          # "YOU CHOSE" badge
for k in range(4):
    fx.add(footstep(), L(1, 0.3 + k * 0.45), -18)      # Sage creeps (barely audible)
fx.add(pop(0.3), L(2, 0.45), -8)                       # sneeze
fx.add(bell(1.4, 2100), L(2, 0.55), -3)                # Bean's bell
fx.add(boom(1.4, 70), L(3, 0.1), 2)                    # BANG on the hatch
fx.add(clang(0.6), L(3, 0.12), -6)
fx.add(sting(2.4), L(3, 0.1), -5)
fx.add(boom(1.0, 80), L(3, 1.5), -3)                   # second bang
fx.add(groan(2.2, 72, dist=.7), L(3, 0.6), -6)
fx.add(boom(0.8, 85), L(3, 4.2), -10)                  # bangs keep going under the next lines
fx.add(boom(0.8, 85), L(3, 7.6), -12)
fx.add(leap(), L(4, 2.0), -10)                         # stranger hops onto the crates (soft)
fx.add(leap(), L(4, 2.8), -12)
fx.add(chime(1.4), L(5, 0.05), -10)                    # CAT FACT
fx.add(creak(1.2), L(7, 0.7), -2)                      # Biscuit... mostly
fx.add(boom(0.9, 80), L(7, 0.9), -6)                   # hatch reacts
fx.add(whoosh(0.8), L(8, 0.4), -8)                     # the beam sweeps
fx.add(whoosh(1.0), L(9, 0.6), -5)                     # beam hits the window
for k in range(3):
    fx.add(heartbeat(), L(10, 0.6 + k * 0.72), -2)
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
