"""Day 12 sound design: synthesised music + SFX timed to the voice lines, mixed with the narration."""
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
music.add(drone(L(10), root=41.2), 0, -4)
music.buf *= music.duck(L(1, 0.0), L(6, 2.6), depth_db=-30, fade=0.3)      # near-silence while the hand searches
music.buf *= music.duck(L(9, 0.3), L(10, 0.0), depth_db=-24, fade=0.3)     # the door opens
music.add(chime(3.0), L(6, 2.6), -6)                   # relief: it slips away
music.add(chime(3.0), L(8, 0.0), -6)                   # the cat flap, the food
music.add(jingle(2.6), L(11, 0.1), 2)

fx = Mix(total)
fx.add(boom(1.8, 60), L(0), -2)                        # DAY 12 stamp
fx.add(pop(), L(0, 0.55), -6)
fx.add(whoosh(1.4), L(0, 0.8), -14)                    # water
fx.add(boom(1.6, 45), L(1, 0.05), 2)                   # BUMP
fx.add(creak(1.0), L(1, 0.1), -4)
fx.add(whoosh(1.0, up=False), L(2, 0.3), -12)          # water dripping off the hand
fx.add(creak(0.6), L(2, 1.2), -10)                     # fingers on the wood
for k in range(2):
    fx.add(heartbeat(), L(3, 0.1 + k * 0.62), -2)      # [pause] PEAK
fx.add(heartbeat(), L(4, 0.4), -8)
fx.add(chime(1.4), L(5, 0.05), -10)                    # CAT FACT
for k in range(4):
    fx.add(click(), L(5, 1.2 + k * 1.1), -16)          # ear swivels
fx.add(whoosh(1.4, up=False), L(6, 1.0), -10)          # the hand slips under
fx.add(whoosh(1.6), L(7, 0.2), -12)                    # the tide
fx.add(creak(0.4), L(8, 1.6), -14)                     # the flap swings
fx.add(tummy(), L(8, 2.0), -8)                         # Biscuit sees the food
fx.add(creak(1.6), L(9, 0.4), -2)                      # the door creaks open
fx.add(sting(2.2), L(9, 1.6), -6)                      # a human hand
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
