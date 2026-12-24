#!/usr/bin/env python3
"""Placeholder score for the edit: ORIGINAL music (own chords, own melody), not the song.
Shares only the tempo grid: 78 BPM, 6/8, 26 beats = 20.0 s, so every cut lands on a beat. Usage: sound.py out.wav"""
import sys, wave
import numpy as np
SR, DUR = 48000, 20.0
N = int(SR * DUR); BEAT = 60 / 78; E8 = BEAT / 3
rnd = np.random.default_rng(7)
L, Rr, SL, SRr = (np.zeros(N + SR * 6) for _ in range(4))      # dry L/R, reverb sends
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

def put(x, t, g=1.0, pan=0.0, send=0.4):
    i = int(t * SR); x = x[:max(0, len(L) - i)]; a = (pan + 1) * np.pi / 4
    L[i:i+len(x)] += x * g * np.cos(a); Rr[i:i+len(x)] += x * g * np.sin(a)
    SL[i:i+len(x)] += x * g * send * np.cos(a * .8 + .16); SRr[i:i+len(x)] += x * g * send * np.sin(a * .8 + .16)

def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / hi) ** 4) * (1 - 1 / (1 + (f / max(lo, 1)) ** 4)); return np.fft.irfft(X, len(x))

def piano(m, vel=.6, d=3.2):                                    # felt piano, additive
    t = np.arange(int(SR * d)) / SR; f = hz(m); x = np.zeros_like(t)
    for k in range(1, 11):
        fk = f * k * np.sqrt(1 + .0004 * k * k)
        if fk > 9000: break
        amp = k ** -(1.75 - .5 * vel) * np.exp(-t * (.75 + .42 * k) * (f / 330) ** .45)
        x += amp * (np.sin(2 * np.pi * fk * t) + .6 * np.sin(2 * np.pi * fk * 1.0007 * t + k))
    x *= np.minimum(1, t / .006); h = band(rnd.normal(size=2400), 150, 900) * np.exp(-np.arange(2400) / 420); x[:2400] += h * .10
    return x * vel * np.minimum(1, (d - t) / .4)

def pad(ms, d, g):
    t = np.arange(int(SR * d)) / SR; e = np.minimum(1, t / 1.0) * np.minimum(1, (d - t) / 1.1); o = []
    for s in (0, 1):
        x = np.zeros_like(t)
        for m in ms:
            for j, det in enumerate((-.06, .05)):
                f = hz(m + det * (1 if s else -1))
                for k in range(1, 6): x += np.sin(2 * np.pi * f * k * t + rnd.random() * 6.28) * k ** -2.1
        o.append(x * e * g / len(ms) * (1 + .12 * np.sin(2 * np.pi * .31 * t + s)))
    return o

def bell(m, d=2.6):
    t = np.arange(int(SR * d)) / SR; f = hz(m); return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * q) for r, a, q in ((1, 1, 1.8), (2.756, .35, 3.4), (5.4, .12, 6))) * np.minimum(1, t / .003)

# one chord per 6/8 bar (13 bars): bass, voicing
A = [(45, [57, 61, 64, 71]), (44, [56, 59, 64, 68]), (42, [57, 61, 64, 68]), (38, [57, 62, 66, 73]), (49, [57, 64, 69, 71]), (47, [57, 62, 66, 69]), (38, [57, 61, 66, 69]), (40, [57, 59, 64, 69]),
     (42, [56, 61, 64, 69]), (38, [57, 61, 64, 66]), (45, [59, 64, 69, 73]), (38, [57, 62, 64, 69]), (45, [57, 61, 64, 71])]
INT = [.42, .45, .55, .58, .62, .66, .72, .80, .95, 1.0, .92, .60, .45]
PAT = [0, 2, 3, 1, 3, 2]
for b, ((bass, v), k) in enumerate(zip(A, INT)):
    t0 = b * 2 * BEAT
    put(piano(bass, .62 * k + .12, 4), t0, .42, -.15)
    if k > .6: put(piano(bass + 12, .4 * k, 3), t0 + BEAT, .25, -.1)
    if b < 12:
        for i, p in enumerate(PAT): put(piano(v[p] + (12 if b in (8, 9, 10) and i % 3 == 2 else 0), (.42 if i % 3 else .55) * k + .1), t0 + i * E8 + rnd.normal() * .004, .30, -.35 + .22 * p)
    else:
        for i, p in enumerate(v): put(piano(p, .42, 4), t0 + i * .07, .3, -.3 + .2 * i)
    pl, pr = pad([m for m in v] + [bass + 12], 2 * BEAT + 1.1, .10 * k + .02)
    i = int(max(0, t0 - .25) * SR); L[i:i+len(pl)] += pl; Rr[i:i+len(pr)] += pr; SL[i:i+len(pl)] += pl * .5; SRr[i:i+len(pr)] += pr * .5
    t = np.arange(int(SR * 2 * BEAT)) / SR; put(np.sin(2 * np.pi * hz(bass) * t) * np.minimum(1, t / .05) * np.exp(-t * .9), t0, .16 * k, 0, 0)
# sparse melody (beat, midi, velocity)
for bt, m, vl in [(4, 76, .5), (5.67, 73, .4), (6, 74, .5), (8, 73, .45), (9, 76, .6), (10.67, 74, .5), (11, 73, .5), (12, 78, .65), (13.33, 76, .5), (14, 74, .55), (15, 71, .55), (15.67, 73, .55), (16, 80, .8), (17.33, 78, .6), (18, 81, .8), (19.33, 80, .6), (20, 76, .7), (21, 78, .55), (21.67, 76, .5), (22, 74, .5), (24, 73, .45)]:
    put(piano(m, vl, 3.6), bt * BEAT, .34, .12, .6)
# air: wind, swells into each cut, star shimmer at night
t = np.arange(N) / SR; w = band(rnd.normal(size=N), 180, 900); put(w / w.std() * (.010 + .007 * np.sin(2 * np.pi * .17 * t) ** 2) * np.minimum(1, t / .5), 0, 1, -.3, .2)
for bt, g in ((4, .035), (9, .04), (12, .025), (16, .085), (22, .045)):
    d = 1.5; q = np.arange(int(SR * (d + .8))) / SR; n = band(rnd.normal(size=len(q)), 900, 6500); put(n / n.std() * np.where(q < d, (q / d) ** 3, np.exp(-(q - d) * 6)), bt * BEAT - d, g, .2, .8)
for i in range(16): put(bell(88 + [0, 2, 5, 7, 9, 12][rnd.integers(6)] - 3), 16 * BEAT + i * E8 * 1.02, .020 + .012 * rnd.random(), rnd.uniform(-.8, .8), 1.2)
for i, m in enumerate([97, 93, 92, 88, 85, 81]): put(bell(m), 18 * BEAT + i * .07, .030, .7 - i * .25, 1.2)
# plate-like reverb by convolution
n = int(SR * 3.4); tt = np.arange(n) / SR
def rev(x):
    ir = rnd.normal(size=n) * np.exp(-tt * 1.9) * np.minimum(1, tt / .02); ir = band(ir, 220, 5200); ir /= np.sqrt((ir ** 2).sum()); M = 1 << int(np.ceil(np.log2(len(x) + n))); return np.fft.irfft(np.fft.rfft(x, M) * np.fft.rfft(ir, M), M)[:N]
l, r = L[:N] + .85 * rev(SL), Rr[:N] + .85 * rev(SRr)
x = np.stack([l, r], 1); x = np.tanh(x / np.abs(x).max() * 1.5); x *= .80 / np.abs(x).max()
fade = np.clip((DUR - t) / 1.6, 0, 1) ** 1.3; x *= (fade * np.minimum(1, t / .02))[:, None]
with wave.open(sys.argv[1], 'wb') as o: o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x * 32767).astype('<i2').tobytes())
print('ok', len(x) / SR, 'rms', x.std())
