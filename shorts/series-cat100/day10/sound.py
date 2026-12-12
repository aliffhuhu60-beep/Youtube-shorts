"""Day 10 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(drone(L(12), root=43.65), 0, -4)
music.buf *= music.duck(L(1, 0.0), L(3, 1.3), depth_db=-22, fade=0.3)      # creep: music down, silence before the Shambler
music.buf *= music.duck(L(11, -0.2), L(12, 0.0), depth_db=-28, fade=0.3)   # hush for the boat
music.add(chime(3.0), L(6, 0.1), -6)                   # release: the cat fact
music.add(chime(3.0), L(9, 0.0), -8)                   # the beach opens up
music.add(jingle(2.6), L(13, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 10 stamp
fx.add(pop(), L(0, 0.55), -6)
for k in range(8):                                     # drips in the alley
    fx.add(click(), L(1, 0.2 + k * 0.37), -20)
for k in range(3):
    fx.add(footstep(), L(2, 0.3 + k * 0.7), -22)       # Bean: silent paws
fx.add(clang(1.0), L(3, 0.1), -6)                      # the bin lid rolls away
fx.add(sting(2.4), L(3, 1.3), -3)
fx.add(boom(1.2, 60), L(3, 1.3), -2)
fx.add(footstep(heavy=2.0), L(3, 1.6), -8)
fx.add(groan(2.6, 68, dist=.4), L(4, 0.0), -2)
fx.add(heartbeat(), L(4, 0.5), -4)
for k in range(4):                                     # sniff sniff
    fx.add(whoosh(0.15), L(5, 0.6 + k * 0.35), -14)
fx.add(chime(1.4), L(6, 0.05), -10)                    # CAT FACT
fx.add(chime(1.0), L(7, 0.4), -8)                      # the scarf
for k in range(4):
    fx.add(creak(0.3), L(8, 0.3 + k * 0.5), -16)       # under the fence
fx.add(whoosh(1.6), L(9, 0.0), -12)                    # waves
fx.add(whoosh(1.6), L(10, 0.4), -12)
fx.add(sting(1.8), L(11, 0.5), -5)                     # someone in the boat
fx.add(groan(1.6, 64, dist=.6), L(11, 0.9), -8)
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
