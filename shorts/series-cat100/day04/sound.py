"""Day 4 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(chime(3.0), L(10, 0.3), -2)                  # mysterious far light
music.add(jingle(2.6), L(12, 0.2), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 4 stamp
fx.add(pop(), L(0, 1.4), -6)                           # "YOU CHOSE A" badge
fx.add(creak(1.0), L(1, 0.2), -6)                      # window frame
fx.add(leap(), L(1, 2.4), -6)
fx.add(leap(), L(2, 0.1), -6)
fx.add(leap(), L(2, 1.0), -6)
fx.add(tummy(0.9), L(3, 0.5), -8)                      # Biscuit wriggles
fx.add(pop(0.4), L(4, 1.05), 2)                        # POP!
fx.add(whoosh(0.5), L(4, 1.05), -6)
fx.add(clang(0.8), L(5, 1.0), -14)                     # a tile slides
fx.add(boom(1.0, 120), L(5, 1.6), -14)
fx.add(chime(1.4), L(6, 0.05), -10)                    # CAT FACT
for k in range(4):
    fx.add(groan(2.0, 70 + k * 9, dist=.7), L(9, k * .35), -6)   # the street below
fx.add(heartbeat(), L(9, 0.4), -4)
fx.add(boom(2.0, 50), L(11, 0.0), -6)                  # A/B card
fx.add(click(), L(12, 1.9), 0)
fx.add(bell(1.6, 2100), L(12, 2.6), -5)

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
