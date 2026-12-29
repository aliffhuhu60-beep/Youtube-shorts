"""Music + effects + mix for The Night Janitor. Everything is synthesised here (no samples).
  python sound.py <lines_dir> <out_dir>     needs timeline.json (node render.js json) ; writes mix.wav and ../words.json
"""
import json, pathlib, sys
import numpy as np, soundfile as sf
from scipy.signal import fftconvolve, butter, sosfilt, resample_poly
HERE = pathlib.Path(__file__).parent; sys.path.insert(0, str(HERE.parent.parent / "tools"))
from sfx_lib import SR, t_, env, boom, whoosh, heartbeat, bell, clang, tick, riser, creak, click, pop, lowpass_fast
LD, OUT = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); OUT.mkdir(parents=True, exist_ok=True)
TL = json.loads((OUT / "timeline.json").read_text()); S = {n: a for n, a, d in TL}; D = {n: d for n, a, d in TL}; TOTAL = TL[-1][1] + TL[-1][2]
R = np.random.default_rng(11); N = int(TOTAL * SR) + SR
bus = {k: np.zeros((N, 2)) for k in ("music", "sfx", "wet", "voice")}
def add(b, x, at, db=0, pan=0.0, wet=0.0):
    i = int(at * SR); x = x[:max(0, N - i)] * 10 ** (db / 20); st = np.stack([x * np.sqrt((1 - pan) / 2), x * np.sqrt((1 + pan) / 2)], 1) * 1.414
    bus[b][i:i + len(x)] += st
    if wet: bus["wet"][i:i + len(x)] += st * wet
bp = lambda x, lo, hi, o=2: sosfilt(butter(o, [lo, hi], "bandpass", fs=SR, output="sos"), x)
lp = lambda x, f, o=2: sosfilt(butter(o, f, "lowpass", fs=SR, output="sos"), x)
noise = lambda d: R.standard_normal(int(d * SR))
# ---------- instruments ----------
def pad(freqs, d, a=1.5, r=1.5, cut=900):
    t = t_(d); x = np.zeros(len(t)); cut *= 1.35
    for f in freqs:
        for det in (-.004, 0, .0035): ph = f * (1 + det) * t + R.random(); x += (2 * (ph % 1) - 1) / len(freqs) / 3
    return 1.45 * lp(x, cut) * env(len(t), a, r) * (.85 + .15 * np.sin(2 * np.pi * .17 * t))
def sub(f, d, a=1.2, r=1.2): t = t_(d); return (.4 * np.sin(2 * np.pi * f * t) + .34 * np.sin(4 * np.pi * f * t) + .14 * np.sin(6 * np.pi * f * t) + .06 * np.sin(8 * np.pi * f * t)) * env(len(t), a, r)
def box(f, d=2.4): t = t_(d); return 2.0 * (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.2) + .4 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t * 7) + .15 * np.sin(2 * np.pi * f * 9.2 * t) * np.exp(-t * 18)) * env(len(t), .002, .3)
def pizz(f, d=.7): t = t_(d); return 1.5 * (.7 * np.sin(2 * np.pi * f * t) + .9 * np.sin(4 * np.pi * f * t) + .25 * np.sin(6.02 * np.pi * f * t)) * np.exp(-t * 9) + lp(noise(d), 1500) * np.exp(-t * 70) * .3
def taiko(f=62, d=1.1): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.3 * np.exp(-t * 26))) / SR) * np.exp(-t * 5) + lp(noise(d), 900) * np.exp(-t * 32) * .8
def stab(freqs, d=.5): t = t_(d); return lp(sum(2 * ((f * t) % 1) - 1 for f in freqs) / len(freqs), 1900) * np.exp(-t * 6) * env(len(t), .008, .1)
A1, C2, D2, E2, F1, G1, B1 = 55, 65.41, 73.42, 82.41, 43.65, 49, 61.74
n = lambda s: 440 * 2 ** (s / 12)
# ---------- effects ----------
def stonehit(d=1.0, f=95): t = t_(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + np.exp(-t * 30))) / SR) * np.exp(-t * 9) + bp(noise(d), 500, 3200) * np.exp(-t * 26) * 1.1 + bp(noise(d), 1500, 6000) * np.exp(-t * 9) * .12 * (R.random(len(t)) > .985) * 6
def grind(d): t = t_(d); g = np.repeat(R.random(int(d * 46) + 2), int(SR / 46) + 1)[:len(t)]; return (bp(noise(d), 110, 520) * 1.6 + bp(noise(d), 900, 2400) * .3) * (.35 + .65 * lp(g, 30)) * env(len(t), .06, .18)
def crackle(d, rate=60): x = np.zeros(int(d * SR)); [x.__setitem__(slice(i, i + 200), x[i:i + 200] + (R.random() * np.exp(-np.arange(200) / 22) * R.standard_normal(200))[:len(x[i:i + 200])]) for i in R.integers(0, len(x), int(d * rate))]; return bp(x, 900, 7000) * 3
def swish(d=.45): t = t_(d); return bp(noise(d), 700, 3800) * np.sin(np.pi * t / d) ** 2
def drop(): t = t_(.5); return np.sin(2 * np.pi * np.cumsum(620 + 1500 * np.clip(t * 9, 0, 1)) / SR) * np.exp(-t * 26)
def shutter(): x = np.zeros(int(.3 * SR)); [x.__setitem__(slice(int(a * SR), int(a * SR) + 2400), x[int(a * SR):int(a * SR) + 2400] + bp(noise(.05), 1200, 8000) * np.exp(-t_(.05) * 90) * g) for a, g in ((0, 1.4), (.075, 1))]; return x
def splash(d=.9): t = t_(d); return bp(noise(d), 500, 6500) * (np.exp(-t * 5) * np.clip(t * 40, 0, 1)) + sum(np.roll(np.pad(drop(), (0, len(t) - int(.5 * SR))), int(k * SR)) * .25 for k in (.1, .2, .33))
def step(): t = t_(.3); return np.sin(2 * np.pi * 85 * t) * np.exp(-t * 34) + bp(noise(.3), 800, 3000) * np.exp(-t * 60) * .5
def keys(d=.5): x = np.zeros(int(d * SR)); [x.__setitem__(slice(i, i + int(.12 * SR)), x[i:i + int(.12 * SR)] + (np.sin(2 * np.pi * (3800 + R.random() * 2600) * t_(.12)) * np.exp(-t_(.12) * 45) * R.random())[:len(x[i:i + int(.12 * SR)])]) for i in R.integers(0, int(d * .7 * SR), 9)]; return x
def woodsnap(): t = t_(.5); return bp(noise(.5), 700, 5000) * np.exp(-t * 48) * 2 + sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 38) for f in (410, 733, 1180)) * .5
def breath(d=1.1): t = t_(d); return bp(noise(d), 500, 2200) * np.sin(np.pi * t / d) ** 1.5
fx = lambda sh, at, x, db=0, pan=0, wet=.35: add("sfx", x, S[sh] + at, db, pan, wet)
mu = lambda at, x, db=0, pan=0, wet=.5: add("music", x, at, db, pan, wet)
# ========== MUSIC ==========
hand = S["hand"] + 1.62; act = S["torch"]; blk = S["black"]
# 1. night drone (A -> F -> A) + a music-box lullaby that never quite resolves
for a, b, f, ch in ((0, S["corridor"] - .2, A1, (110, 130.8, 164.8)), (S["corridor"] - .8, S["lunch"] + .3, F1, (87.3, 130.8, 174.6)), (S["lunch"] - .4, hand, A1, (110, 146.8, 164.8))):
    d = b - a; mu(a, sub(f, d, .25 if a == 0 else 1), -13); mu(a, pad(ch, d, .3 if a == 0 else 1.2, 1.0, 620), -14)
LUL = [(0, 0), (.62, 7), (1.24, 5), (1.86, 2), (2.48, 3), (3.72, 0), (4.34, -2), (4.96, 2)]
def lull(at, end, db, drop_last=False):
    for k, (dt, s) in enumerate(LUL):
        if at + dt < end and not (drop_last and k == len(LUL) - 1): mu(at + dt, box(n(s)), db - (k % 2) * 1.5, pan=.25 * (-1) ** k, wet=.9)
lull(S["push"] - .1, 99, -20); lull(S["kids"] + .2, 99, -19)
# 2. curious plucks in the closet; they stop dead at the crack in his hand
for i, s in enumerate((-24, None, -17, -24, None, -16, -21, -17, -24, None, -17, -12, -14, -17)):
    a = S["lunch"] + .1 + i * .36
    if s is not None and a < hand - .5: mu(a, pizz(n(s) / 2 * 2), -13, pan=-.15)
mu(S["empty"] - .3, sub(F1, 8.2, 1.8, 1.4), -14); mu(S["empty"] - .3, pad((349.2, 370), 7.6, 3.2, 1.4, 1400), -29)     # thin dissonant line under the plinth clue
mu(S["tonight"] + 1.3, sub(A1, 1.5, .02, 1.2), -12)
# 3. waiting: only room and clock; a high held string creeps in
mu(S["wait"] + .4, pad((880, 932.3), act - S["wait"] - .5, 3.0, .1, 2600), -27)
# 4. the fight: 144 bpm ostinato, taiko, stabs; hard cut to black
bt = 60 / 144; a0 = S["lens"]; nb = int((blk - .12 - a0) / (bt / 2)); full = S["stomp"] + .36
for i in range(nb):
    a = a0 + i * bt / 2; lift = 0 if a < S["duck"] else (1 if a < S["leap"] else 3); f = [A1, A1, C2, A1, G1, A1, E2, D2][i % 8] * 2 ** (lift / 12)
    x = lp(2 * ((f * 2 * t_(.2)) % 1) - 1, 1100 if a < full else 1900) * np.exp(-t_(.2) * 14); mu(a, x, -15 if a < full else -11, wet=.15)
    if a >= full:
        if i % 8 in (0, 3, 6): mu(a, taiko(), -7, wet=.4)
        if i % 2: mu(a, bp(noise(.08), 5000, 11000) * np.exp(-t_(.08) * 60), -21, pan=.3, wet=.1)
        if i % 16 in (0, 10): mu(a, stab([q * 2 ** (lift / 12) for q in (220, 261.6, 329.6, 466.2)]), -12, wet=.5)
mu(act, sub(A1, S["lens"] - act + .3, .3, .2), -14)
# 5. home: the same lullaby, warm, in F major
mu(S["carry"] - .2, pad((87.3, 130.8, 174.6, 220), D["carry"] + .6, 1.6, 1.0, 900), -15); mu(S["putback"] - .3, pad((65.4, 130.8, 164.8, 196), D["putback"] + .6, 1.0, 1.2, 1000), -19); mu(S["carry"] - .1, sub(F1, 3.6, 1.2, .8), -15); mu(S["putback"] - .2, sub(C2, 3.8, .8, 1.2), -16)
lull(S["carry"] + .35, 99, -22)
mu(S["stone"] - .3, pad((110, 164.8, 220, 246.9), 3.6, 1.0, 1.2, 1500), -15); mu(S["stone"] + .6, pad((440, 659.3, 880), 2.6, 1.8, .7, 3200), -28)
# 6. morning: lullaby again, with its last note missing; one wrong note at the end
lull(S["morning"] + .15, S["plaque2"] - .1, -19); mu(S["morning"], pad((130.8, 196, 246.9), 2.9, .8, .6, 1300), -20)
mu(S["end"] + 1.75, box(n(1), 1.4), -15, wet=1.2); mu(S["end"] + 1.78, box(n(0) * .985, 1.4), -18, pan=.4, wet=1.2)
# ========== EFFECTS ==========
air = lp(noise(TOTAL), 240) * .5; air *= np.interp(np.arange(len(air)) / SR, [0, S["black"] - .02, S["black"], S["carry"], TOTAL - .9, TOTAL - .85], [1, 1, .12, 1, 1, .1]); add("sfx", air, 0, -31)
fx("hook", .3, grind(1.25), -11, .4); [fx("hook", a, swish(.5), -21, -.4) for a in (.05, .65, 1.25)]; fx("hook", 0, boom(1.4, 60), -11)
fx("face", .3, whoosh(.25), -26); [fx("push", k / 3, grind(.3), -10, .2) or fx("push", k / 3, step(), -18) for k in range(5)]
[fx("mop", a, swish(.55), -14, p) for a, p in ((.0, -.4), (.66, .4), (1.3, -.3))]; [fx("corridor", a, step(), -17, wet=1) for a in (.1, .46, .82, 1.18, 1.54, 1.9)]
fx("kids", .08, pop(), -19, -.4); fx("kids", .28, pop(), -19, .4); fx("phone", 0, whoosh(.3), -22); fx("phone", 1.05, shutter(), -5); fx("phone", 1.06, bell(1.6, 3100), -31)
fx("lunch", .02, click(), -14); fx("lunch", .15, creak(.5), -15); fx("lunch", .7, crackle(.8, 26), -28); fx("lunch", 1.3, box(n(19), .5), -27)
fx("shrug", .28, swish(.3), -20); fx("shrug", .3, keys(), -17); fx("shrug", 1.0, keys(.4), -22)
fx("hand", .1, breath(), -21); fx("hand", 1.62, boom(2.0, 74), -2); fx("hand", 1.62, crackle(.35, 260), -7); fx("hand", 1.62, woodsnap(), -13); fx("hand", 1.95, crackle(1.2, 40), -21)
fx("empty", .1, bell(2, 1568), -34, wet=1.2); fx("plaque", .35, swish(.8), -13); fx("plaque", .4, crackle(.8, 90), -24); fx("plaque", 1.15, boom(1.9, 66), -5)
fx("tonight", .22, whoosh(.3), -23); fx("tonight", 1.33, whoosh(.32), -11); fx("tonight", 1.7, taiko(80), -6); fx("tonight", 1.7, woodsnap(), -18)
[fx("clock", a, tick(.06, 2600), -9 if a != .5 else -4, wet=.5) for a in (0, .5, 1.0)]; fx("clock", .52, bell(2.6, 262), -15, wet=1); [fx("wait", a, tick(.06, 2600), -17 - 2 * a, wet=.7) for a in (.2, .7, 1.2, 1.7)]
fx("drip", .93, drop(), -8, wet=1.2); [fx("eyes", a, box(n(-11 + i * 1), 1.6), -19 - i, p, 1.2) or fx("eyes", a, heartbeat(), -9) for i, (a, p) in enumerate(((.35, -.6), (.7, .5), (1.0, .1), (1.15, .7), (1.25, -.8)))][:0]
fx("wake", .16, stab((233, 247, 466, 494), .6), -9); fx("wake", .16, breath(.35), -13); fx("wake", .66, click(), -7); fx("wake", .66, boom(1, 55), -9)
fx("torch", .05, click(), -6); [fx("torch", a, whoosh(.24), -17, p) for a, p in ((.2, -.2), (.82, .3), (1.32, .5))]; [fx("torch", a, heartbeat(), -8) for a in (.45, 1.1)]
[fx("lens", a, heartbeat(), -5) for a in (0, .5, .9)]; fx("lens", 0, riser(1.2), -19); [fx("ring", a, box(n(-12), 1.2), -15, p, 1) or fx("ring", a, taiko(55), -9, p) for a, p in ((.7, 0), (.9, -.6), (1.05, .4), (1.2, .7))]
fx("stomp", .12, whoosh(.26, False), -13); fx("stomp", .36, boom(1.6, 80), 1); fx("stomp", .36, stonehit(), -3); fx("stomp", .4, crackle(.5, 160), -12)
fx("duck", .06, grind(.3), -15, -.4); fx("duck", .3, whoosh(.34), -5, -.5); fx("duck", .42, swish(.35), -10, .4); fx("duck", .82, swish(.3), -14, .2); fx("duck", .86, keys(.3), -22)
fx("clash", .22, whoosh(.24), -9, -.4); fx("clash", .42, stonehit(1, 120), -2, .3); fx("clash", .42, taiko(70), -4); fx("clash", .42, woodsnap(), -15); fx("clash", .45, crackle(.5, 130), -13, .4); fx("clash", .84, whoosh(.22, False), -9, .4); fx("clash", 1.0, boom(1.1, 88), -2); fx("clash", 1.0, clang(.6), -15); fx("clash", 1.02, bp(noise(.45), 600, 3800) * np.exp(-t_(.45) * 6), -15, -.4)
fx("smash", .1, grind(.35), -14); fx("smash", .36, whoosh(.24, False), -7); fx("smash", .3, swish(.4), -13, -.5); fx("smash", .56, boom(1.8, 74), 1); fx("smash", .56, stonehit(1.2, 78), -2); fx("smash", .58, crackle(.7, 220), -9); fx("smash", .95, step(), -13, -.5)
fx("spill", .16, swish(.2), -13); fx("spill", .28, clang(.8), -9); fx("spill", .28, step(), -8); fx("spill", .36, splash(), -8, .4)
fx("slide", 0, bp(noise(1.35), 400, 3500) * np.sin(np.pi * t_(1.35) / 1.35) ** .7, -13); fx("slide", .45, whoosh(.35), -11); fx("slide", .1, keys(), -22); fx("slide", .95, grind(.4), -13, .2); fx("slide", 1.38, boom(1.5, 70), -1, .2); fx("slide", 1.38, stonehit(1.2, 84), -4, .2); fx("slide", 1.42, crackle(.5, 150), -13, .3)
fx("leap", .0, whoosh(.5), -12, -.5); fx("leap", .2, swish(.5), -17); fx("leap", .92, whoosh(.24), -8, .3); fx("leap", 1.14, stonehit(1.1, 112), -3, -.1); fx("leap", 1.14, clang(.6), -15); fx("leap", 1.14, taiko(75), -5); fx("leap", 1.48, whoosh(.2, False), -8, -.3); fx("leap", 1.66, stonehit(1.1, 86), -2, .1); fx("leap", 1.66, boom(1.3, 84), -1); fx("leap", 1.7, crackle(.5, 130), -13); fx("leap", 1.72, whoosh(.45), -12, .5)
[fx("top", a, whoosh(.3), -13 - (3 - i), (-1) ** i * .6) for i, a in enumerate((0, .42, .8, 1.12))]; fx("top", .1, grind(1.4), -12); [fx("top", a, taiko(58), -10) for a in (.2, .6, 1.0, 1.4)]
fx("snap", .26, whoosh(.24, False), -10); fx("snap", .5, woodsnap(), -1); fx("snap", .5, stonehit(1.2, 80), -4); fx("snap", .5, boom(1.4, 78), -4); fx("grab", 0, riser(.97), -10); fx("grab", .1, whoosh(.8), -12); fx("grab", .93, boom(1.4, 50), -2)
[fx("carry", a, stonehit(.5, 62), -17, p, .9) for a, p in ((.3, -.4), (1.22, .3), (2.15, -.2))]; fx("putback", .55, stonehit(.7, 70), -15, wet=.15); fx("putback", 1.5, swish(.3), -23, .3); fx("putback", 2.5, taiko(150, .4), -19, -.3); fx("putback", .2, grind(.35), -22)
c = crackle(2.0, 150); fx("stone", .5, c * np.linspace(.3, 1, len(c)), -17); fx("stone", .5, grind(2.0), -21); fx("stone", 2.45, bell(2.2, 1318), -31, wet=1.2)
crowd = sum(bp(noise(4.6), 280 + 90 * i, 520 + 260 * i) * (.5 + .5 * lp(np.repeat(R.random(60), int(4.6 * SR / 60) + 1)[:int(4.6 * SR)], 6)) for i in range(4)); crowd = crowd[:int(4.6 * SR)] * env(int(4.6 * SR), .6, .5)
fx("morning", 0, crowd[:int(2.75 * SR)] * env(int(2.75 * SR), .6, .3), -22, wet=.8); [fx("morning", a, step(), -24, p, .8) for a, p in ((.2, -.7), (.5, .7), (.85, -.6), (1.2, .6), (1.55, -.5), (1.9, .5), (2.3, -.4))]; fx("kids2", 0, crowd[:int(1.8 * SR)] * env(int(1.8 * SR), .1, .2), -23)
fx("plaque2", .02, boom(2.0, 62), -1); fx("plaque2", .4, bell(1.8, 2093), -31, wet=1.2); fx("kids2", 1.25, shutter(), -5); fx("kids2", 1.26, bell(1.4, 3100), -32)
fx("end", 1.72, grind(.26), -11); fx("end", 1.75, crackle(.5, 90), -15); fx("end", 1.75, boom(1.2, 58), -5); fx("end", 3.0, drop(), -9, wet=1.4)
# ========== VOICE ==========
PLACE = [("hook", .12), ("face", .1), ("mop", .0), ("kids", .15), ("phone", .1), ("nice1", .3), ("lunch", .35), ("shrug", .35), ("hand", .2), ("window", .35), ("empty", .3), ("plaque", .5), ("tonight", .15), ("carry", .75), ("putback", 1.0), ("morning", .45), ("kids2", .2), ("end", .55)]
lines = [l.strip() for l in (HERE / "script.txt").read_text().splitlines() if l.strip()]; al = json.loads((LD / "align.json").read_text()); words = []; prev = 0; SPAN = []
for i, (sh, o) in enumerate(PLACE):
    w, sr = sf.read(LD / f"line{i:02}.wav"); w = w if w.ndim == 1 else w.mean(1); a, b = al[i]["trim"]; w = w[int(a * sr):int(b * sr)]; w = resample_poly(w, SR, sr) if sr != SR else w
    w = sosfilt(butter(2, 75, "highpass", fs=SR, output="sos"), w); ev = np.sqrt(np.convolve(w ** 2, np.ones(1440) / 1440, 'same')) + 1e-6; tg = np.percentile(ev, 85); w = w * np.clip(tg / ev, .5, 2.4) ** .5; act_ = np.abs(w) > .1 * np.abs(w).max(); w = w * (10 ** (-13.6 / 20) / np.sqrt(np.mean(w[act_] ** 2))); w *= env(len(w), .005, .03)
    at = S[sh] + o
    if at < prev + .12: print(f"line {i} pushed {prev + .12 - at:.2f}s"); at = prev + .12
    prev = at + len(w) / SR; add("voice", w, at, 0, wet=.10); SPAN.append((at, prev)); W = lines[i].split()
    end = next((s for _, s, d in TL if s > prev), 1e9); print(f"{i:2} {at:6.2f}-{prev:6.2f} {sh:8} shot ends {S[sh] + D[sh]:.2f} {lines[i]}")
    for k, q in enumerate(W): s0 = at + al[i]["w"][k] - a; words.append({"w": q, "a": round(max(s0 - .03, 0), 3), "b": round((at + al[i]["w"][k + 1] - a - .03) if k + 1 < len(W) else prev + .22, 3)})
(HERE / "words.json").write_text(json.dumps(words))
# ========== MIX ==========
m = int(2.6 * SR); tt = np.arange(m) / SR; ir = np.stack([lp(R.standard_normal(m), 5200) * np.exp(-tt * 3.0) * np.clip(tt * 60, 0, 1) for _ in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
hpw = butter(2, 170, 'highpass', fs=SR, output='sos')
wet = np.stack([fftconvolve(sosfilt(hpw, bus["wet"][:, k]), ir[:, k])[:N] for k in (0, 1)], 1) * .5
v = np.abs(bus["voice"]).max(1); e = np.convolve(v[::480], np.ones(24) / 24, "same"); g = np.interp(np.arange(N), np.arange(len(e)) * 480, np.clip(e / .05, 0, 1)); g = np.convolve(g[::480], np.ones(12) / 12, "same"); g = np.interp(np.arange(N), np.arange(len(g)) * 480, g)
duck = (10 ** (-15 * g / 20))[:, None]; cutm = np.ones(N); a, b = int((blk - .01) * SR), int((S["carry"] - .15) * SR); cutm[a:b] = .0; cutw = np.ones(N); cutw[a:b] = np.linspace(1, .0, b - a) ** 3; ea = int((S["end"] + 2.75) * SR); cutm[ea:] = 0
x = bus["music"] * duck * cutm[:, None] + bus["sfx"] * (10 ** (-9 * g / 20))[:, None] + wet * duck * cutw[:, None] + bus["voice"]
x += .55 * sosfilt(butter(1, 3200, "highpass", fs=SR, output="sos"), x, axis=0)                      # a little air
x = sosfilt(butter(2, 34, "highpass", fs=SR, output="sos"), x, axis=0); x = x - .35 * sosfilt(butter(1, 90, "lowpass", fs=SR, output="sos"), x, axis=0)
# slow levelling (keeps the reveals, tames the 11 LU range), frozen during the black cut
k_ = sosfilt(butter(2, 140, "highpass", fs=SR, output="sos"), x.mean(1)); h = 4800; q = np.array([np.sqrt(np.mean(k_[j:j + 5 * h] ** 2)) for j in range(0, N, h)]); lv = 20 * np.log10(q + 1e-6); gn = np.clip((-18.5 - lv) * .5, -5, 5.5); gn[int((blk - .1) * 10):int((S["carry"] + .1) * 10)] = 0; gn = np.convolve(np.pad(gn, 4, "edge"), np.hanning(9) / np.hanning(9).sum(), "valid"); x *= 10 ** (np.interp(np.arange(N), np.arange(len(gn)) * h + h // 2, gn) / 20)[:, None]
x *= 10 ** (-1.5 / 20); x = np.tanh(x * 1.1); x = x[:int(TOTAL * SR)]; x[-int(.08 * SR):] *= np.linspace(1, 0, int(.08 * SR))[:, None]; x *= .84 / np.abs(x).max(); sf.write(OUT / "mix.wav", x, SR); print("mix", len(x) / SR)
bed = bus["music"] * duck * cutm[:, None] + bus["sfx"] * (10 ** (-9 * g / 20))[:, None] + wet * duck * cutw[:, None]; kf = lambda y: sosfilt(butter(2, 140, "highpass", fs=SR, output="sos"), y.mean(1)); vb, bb = kf(bus["voice"]), kf(bed)
rm = lambda y: 20 * np.log10(np.sqrt(np.mean(y ** 2)) + 1e-9); print("voice minus bed (dB, above 140 Hz):", " ".join(f"{rm(vb[int(p * SR):int(z * SR)]) - rm(bb[int(p * SR):int(z * SR)]):.0f}" for p, z in SPAN))
