"""Cat Apocalypse 3D: shared sound bed + mixer. A day's sound.py makes S = Sound(folder) and places events with S.at(line, dt)."""
import subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).parents[3] / "tools"))
from sfx_lib import *  # noqa
from sfx_lib import SR, Mix, lowpass_fast, pulse_track, drone, whoosh
def t_(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (f > lo) * (f < hi); return np.fft.irfft(X, len(x))
R = np.random.default_rng(23)
def crash(d=1.4, lo=180, hi=5200):
    """Wood splintering: many short cracks over a noise burst."""
    t = t_(d); o = bp(R.standard_normal(len(t)), lo, hi) * np.exp(-t * 7) * .8
    for _ in range(22):
        a = int(R.uniform(0, d * .45) * SR); n = int(R.uniform(.01, .05) * SR); o[a:a + n] += bp(R.standard_normal(n), 500, 6000) * np.exp(-np.arange(n) / n * 5) * R.uniform(.5, 1.6)
    return o / np.abs(o).max()
def meow(d=.55, f0=620, up=1.0):
    t = t_(d); k = t / d; f = f0 * (1 + .45 * np.sin(np.pi * k) * up - .15 * k); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * n) / n ** 1.1 for n in range(1, 9)); return bp(x, 500, 1100 + 2600) * np.sin(np.pi * np.clip(k, 0, 1)) ** .6 / 2.2
def purr(d=2.0): t = t_(d); return lowpass_fast(R.standard_normal(len(t)), 420) * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * 25 * t))) * np.sin(np.pi * t / d) ** .5 * 2.2
def hissing(d=.8): t = t_(d); return bp(R.standard_normal(len(t)), 2600, 9000) * np.sin(np.pi * t / d) ** .7 * .6
def static(d=1.5): t = t_(d); return bp(R.standard_normal(len(t)), 700, 5200) * (.5 + .5 * lowpass_fast(R.standard_normal(len(t)), 9) * 8).clip(.1, 1.2) * .35 + .06 * np.sin(2 * np.pi * (900 + 500 * np.sin(2 * np.pi * .8 * t)) * t)
def scream(d=1.5): t = t_(d); f = 780 + 260 * np.exp(-t * 2) + 30 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * n + R.uniform(0, 6)) / n for n in range(1, 10)) + .5 * R.standard_normal(len(t)); return bp(x, 600, 4200) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .4 / 2.5
def humming(notes=(392, 440, 392, 330, 349, 392), d=.5): return np.concatenate([np.sin(2 * np.pi * f * t_(d)) * np.sin(np.pi * t_(d) / d) ** 2 for f in notes]) * .4
def flash(): t = t_(1.2); w = np.sin(2 * np.pi * (3000 + 5200 * t) * t) * np.exp(-t * 3) * .16; c = bp(R.standard_normal(len(t)), 900, 9000) * np.exp(-t * 34); return w + c * 1.3
def wind(d): t = t_(d); return bp(R.standard_normal(len(t)), 120, 900) * (.6 + .4 * np.sin(2 * np.pi * .7 * t)) * .5
def warm(d, ch=(261.6, 329.6, 392, 493.9)): t = t_(d); return sum(np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) for f in ch) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5 / 7
def thud(d=.6, f=80): t = t_(d); return np.sin(2 * np.pi * f * np.exp(-t * 4) * t) * np.exp(-t * 9) + bp(R.standard_normal(len(t)), 60, 700) * np.exp(-t * 26) * .5
class Sound:
    def __init__(s, here): s.H = Path(here); s.d = [float(x) for x in (s.H / "durations.txt").read_text().split(",")]; s.s = np.concatenate([[0], np.cumsum(s.d)]); s.T = sum(s.d) + .4; s.m = Mix(s.T); s.f = Mix(s.T)
    def at(s, i, dt=0.0): return s.s[i] + dt
    def fx(s, x, i, dt=0.0, g=0.0): s.f.add(x, s.at(i, dt), g)
    def mu(s, x, i, dt=0.0, g=0.0): s.m.add(x, s.at(i, dt), g)
    def hush(s, i, a, j, b, db=-30): s.m.buf *= s.m.duck(s.at(i, a), s.at(j, b), depth_db=db, fade=.08)
    def beat(s, i, j, bpm=140, g=-3): s.mu(pulse_track(s.s[j] - s.s[i], bpm=bpm), i, 0, g)
    def write(s):
        v, r = sf.read(s.H / "voice.mp3"); v = v.mean(axis=1) if v.ndim > 1 else v; v = np.interp(np.arange(int(len(v) * SR / r)) / SR, np.arange(len(v)) / r, v); n = int(s.T * SR); V = np.zeros(n); V[:min(n, len(v))] = v[:n]
        M, F = s.m.buf[:n], s.f.buf[:n]; k = int(.15 * SR); e = np.convolve(np.abs(V), np.ones(k) / k, "same"); du = 1 - .6 * np.clip(e / (e.max() + 1e-9) * 4, 0, 1)
        F = F / (np.percentile(np.abs(F), 99.9) + 1e-9); F = np.tanh(F) * (1 - .35 * np.clip(e / (e.max() + 1e-9) * 4, 0, 1))
        x = np.tanh((V + M / (np.abs(M).max() + 1e-9) * .2 * du + F * .42) * 1.1) * .9; fo = int(.25 * SR); x[-fo:] *= np.linspace(1, 0, fo)
        sf.write(s.H / "mix.wav", x.astype(np.float32), SR); subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(s.H / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-b:a", "192k", str(s.H / "mix.mp3")], check=True); (s.H / "mix.wav").unlink(); print("mix", s.H.name, round(s.T, 2))
