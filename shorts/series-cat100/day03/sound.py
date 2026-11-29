"""Day 3 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parents[2] / "tools"))
from sfx_lib import (SR, Mix, bell, boom, chime, clang, click, creak, drone, footstep, groan, heartbeat, leap,  # noqa: E402
                     jingle, pop, sting, tummy, whoosh)

durs = [float(x) for x in (HERE / "durations.txt").read_text().split(",")]
starts = np.concatenate([[0], np.cumsum(durs)[:-1]])
total = sum(durs) + 0.6
L = lambda i, dt=0.0: starts[i] + dt  # noqa: E731

music = Mix(total)
music.add(drone(L(14), root=46.25), 0, -4)
music.buf *= music.duck(L(1, 0.0), L(4, 0.0), depth_db=-30, fade=0.4)   # tense hush before the bonk
music.add(jingle(2.6), L(14, 0.2), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 3 stamp
fx.add(pop(), L(0, 1.6), -6)                           # "nobody voted" badge
for k in range(3):
    fx.add(heartbeat(), L(1, 0.3 + k * 0.72), -2)
fx.add(groan(1.6, 80), L(1, 0.2), -8)
fx.add(whoosh(0.4), L(3, 0.4), -6)                     # colander off the head
fx.add(clang(1.8), L(4, 0.35), 2)                      # BONK
fx.add(groan(2.2, 70), L(5, 0.0), -3)                  # stumbles back
fx.add(footstep(heavy=1.2), L(5, 0.6), -4)
fx.add(footstep(heavy=1.2), L(5, 1.3), -4)
fx.add(chime(1.4), L(7, 0.05), -10)                    # CAT FACT
for k in range(3):                                     # three leaps
    fx.add(leap(), L(7, 0.9 + k * 0.9), -4)
fx.add(leap(), L(8, 0.4), -4)
fx.add(tummy(1.0), L(9, 0.4), -6)                      # Biscuit can't make it (comedic)
fx.add(whoosh(0.6), L(10, 0.6), -6)                    # pulled up by the scruff
fx.add(groan(2.0, 76), L(11, 0.1), -3)
fx.add(creak(1.0), L(12, 1.2), -6)                     # the open window
fx.add(boom(2.0, 50), L(13, 0.0), -6)                  # A/B card
fx.add(click(), L(14, 1.9), 0)
fx.add(bell(1.6, 2100), L(14, 2.6), -5)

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
