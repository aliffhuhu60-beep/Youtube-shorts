"""Music + SFX + mix for The Lift That Judges You (100% synthesised).  python3 sound.py [A|B|C]  -> mix.mp3 (-14 LUFS)
The letter picks the Mm-HM voice (see mmhm.py); picture does not need re-rendering when it changes."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
from mmhm import mmhm
import sfx_lib as s
from sfx_lib import SR, Mix, lowpass_fast as lp
H = Path(__file__).parent; VER = sys.argv[1] if len(sys.argv) > 1 else "A"
TL = json.load(open(H / "timeline.json")); L = [x["t"] for x in TL["lines"]]; MM = json.load(open(H / "mm.json")); SH = [a for a, _ in json.load(open(H / "times.json"))]
END = TL["total"] + .5; B = MM["beat"]; D0 = L[13]; rng = np.random.default_rng(4); sh = lambda n: SH[n - 1]
mu, fx, hm = Mix(END), Mix(END), Mix(END)
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
T = lambda d: np.arange(int(d * SR)) / SR
def pizz(n, d=.45): t = T(d); f = hz(n); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 5 * k)) / k ** 1.2 for k in range(1, 8)) * np.minimum(1, t / .003) * .5
def bass(n, d=.4): t = T(d); f = hz(n); return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + .45 * np.sin(4 * np.pi * f * t) + .2 * np.sin(6 * np.pi * f * t))) * np.minimum(1, t / .006) * np.minimum(1, (d - t) / .05) * np.exp(-t * 2.2) * .6
def cel(n, d=1.8): t = T(d); f = hz(n); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 2.8) + .35 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 8)) * np.minimum(1, t / .002) * .45
def pad(ns, d): t = T(d); e = np.clip(np.minimum(t / .5, (d - t) / .6), 0, 1); return lp(sum(np.sin(2 * np.pi * hz(n) * (1 + c) * t + n) + .4 * np.sin(4 * np.pi * hz(n) * (1 - c) * t) for n in ns for c in (-.0015, .0015)), 1400) * e * .07
def kick(): t = T(.3); return np.sin(2 * np.pi * (48 * t + 90 / 28 * (1 - np.exp(-28 * t)))) * np.exp(-t * 11)
def nz(d, k, hp=0): x = rng.standard_normal(int(d * SR)); x = x - lp(x, hp) if hp else x; return x * np.exp(-T(d) * k)
clap = lambda: (nz(.2, 26, 1200) + np.concatenate([np.zeros(int(.012 * SR)), nz(.2, 26, 1200)])[: int(.2 * SR)]) * .35
hat = lambda: nz(.06, 80, 6000) * .3
def ding(f=1046, d=1.4): t = T(d); return (np.sin(2 * np.pi * f * t) + .4 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 4)) * np.exp(-t * 3.6) * np.minimum(1, t / .002) * .5
def step(k=1.0): return (np.sin(2 * np.pi * 110 * k * T(.12)) * np.exp(-T(.12) * 40) + lp(nz(.12, 55), 1800 * k) * 1.2) * .6
def boing(f=200): t = T(.35); return np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 6))) / SR) * np.exp(-t * 8) * .5
def paper(d=.25): return (lambda x: x - lp(x, 1500))(rng.standard_normal(int(d * SR))) * np.sin(np.pi * T(d) / d) * (.4 + .6 * (np.sin(2 * np.pi * 31 * T(d)) > 0)) * .25
def sweep(d, a, b): t = T(d); return np.sin(2 * np.pi * np.cumsum(a * (b / a) ** (t / d)) / SR) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .03) * .4
def room(d): return lp(rng.standard_normal(int(d * SR)), 260) * np.clip(np.minimum(T(d) / .4, (d - T(d)) / .4), 0, 1) * .5

# ---------- music (137 BPM, C minor sneaking -> C major once people stop hiding) ----------
def sneak(a, b, dens=1, g=-13, drums=False, root=48):
    t, i = a, 0; ln = [0, None, 7, 6, 3, None, 5, 3, 0, None, 7, 10, 8, 7, 3, 2]
    while t < b - .1:
        n = ln[i % 16]
        if n is not None and (dens or i % 4 == 0): mu.add(pizz(root + 12 + n), t, g); 
        if i % 4 == 0: mu.add(bass(root - 12 + (7 if i % 8 == 4 else 0), .3), t, g + 1)
        if drums and i % 2: mu.add(hat(), t, g - 2)
        if drums and i % 4 == 2: mu.add(clap(), t, g - 5)
        t += B / 2; i += 1
def happy(a, b, g=-13):
    t, i = a, 0; ch = [(48, 52, 55), (53, 57, 60), (55, 59, 62), (48, 52, 55)]; mel = [12, None, 16, 19, None, 16, 12, 14]
    while t < b - .1:
        c = ch[(i // 8) % 4]; r = c[0] - 12 if c[0] < 53 else c[0] - 12
        if i % 2 == 0: mu.add(bass(r + (7 if i % 4 == 2 else 0), .3), t, g + 1)
        else: [mu.add(pizz(n + 12, .25), t, g - 6) for n in c]; mu.add(hat(), t, g - 3)
        if i % 4 == 2: mu.add(clap(), t, g - 4)
        if i % 4 == 0: mu.add(kick(), t, g + 1)
        m = mel[i % 8]
        if m is not None: mu.add(cel(c[0] + m + 12 if m < 13 else 48 + m + 12, .8), t, g - 1)
        t += B / 2; i += 1
sneak(0, L[1] - .05, g=-15); sneak(sh(5), L[4]); sneak(L[5], L[6]); sneak(L[7], L[8] - .1); sneak(L[9], L[11], drums=True, g=-12); sneak(L[12], D0 - .25, drums=True, g=-12)
mu.add(s.riser(.9)[: int(.9 * SR)], D0 - .95, -20)
seq = [0, 0, 3, 0, 5, 3, 0, 0]                                                                       # dance: 4 bars, the hum is the tune
for i in range(15):
    t = D0 + i * B; r = 36 + seq[i // 2]
    if i == 0: continue
    mu.add(kick(), t, -3)
    if i % 2: mu.add(clap(), t, -6 if i < 8 else -3)
    for k, n in ((0, r), (.5, r + 12), (.75, r + 7)): mu.add(bass(n, .22 if k else .34), t + k * B, -6)
    for k in (.0, .25, .5, .75): mu.add(hat(), t + k * B, -9 if k == .5 else -14)
    if i >= 4: [mu.add(pizz(n, .3), t + k * B, -13) for k, n in ((.5, r + 27), (.75, r + 31))]
    if i >= 8: [mu.add(cel(n, .5), t + k * B, -13) for k, n in ((0, r + 36), (.5, r + 39))]
for i in range(8):
    st = 2 ** (seq[i] / 12); x = mmhm(VER, (st, .34, .0975, .30 if i < 7 else 0, 0, .9, 1.0)); hm.add(x, D0 + i * 2 * B, -4)
    if i >= 4: hm.add(mmhm("B" if VER != "B" else "A", (st * 1.5, .34, .0975, .30 if i < 7 else 0, 0, .9, 1.0)), D0 + i * 2 * B, -14)
mu.add(pizz(60, 1.6) + .4 * cel(75, 1.6), L[14] + .02, -9); mu.add(pad([48, 51], 1.6), L[14], -10)
sneak(L[15], L[16], dens=0); sneak(L[16], sh(27) - .02, drums=True, g=-12, root=50)
for t0, ns, d in [(L[21], (60, 64, 67), 3.7), (L[23] + .3, (53, 57, 60), 1.6), (L[24], (48, 55, 64), 2.4), (L[25], (57, 60, 64), 1.35), (L[25] + 1.25, (53, 60, 65), 1.4)]: mu.add(pad(ns, d), t0, -6)
for k, n in enumerate([76, 79, 72, 74, 76, 67]): mu.add(cel(n), L[21] + .1 + k * .42, -14)
for k, n in enumerate([84, 79, 76, 77, 76, 72, 74, 79, 76, 72, 84]): mu.add(cel(n), L[24] + .05 + k * B, -13)
happy(L[26], sh(41), g=-12); happy(sh(41), L[28] + 1.75, g=-12); [mu.add(cel(n, 2.4), L[28] + 1.76, -9) for n in (72, 76, 79, 84)]; mu.add(pad([48, 55, 64, 72], 1.5), L[28] + 1.5, -4)
for k, n in enumerate([48, 51, 54, 55, 54]): mu.add(pizz(n), L[29] + .05 + k * B, -12)

# ---------- sound effects ----------
fx.add(s.whoosh(.55), 0, -11); [fx.add(step(1.5), .14 + i * .1, -10) for i in range(8)]; fx.add(ding(1318), .44, -9); fx.add(boing(320), sh(2), -16); fx.add(lp(rng.standard_normal(int(1.1 * SR)), 180), sh(2), -24)
fx.add(s.click(), sh(4) + .02, -10); fx.add(s.click(), sh(4) + .78, -10); fx.add(sweep(.5, 240, 150), sh(5), -22)
[fx.add(step(.9), L[3] + .05 + i * .34, -13) for i in range(6)]; [fx.add(paper(), L[3] + .3 + i * .6, -13) for i in range(3)]; fx.add(paper(.45), L[4] + .22, -8); fx.add(sweep(.4, 420, 260), L[4] + .24, -20)
fx.add(sweep(.28, 900, 2200) * .4 + nz(int(1) * .28, 6, 2500)[: len(T(.28))] * .2, L[5] + .1, -16); fx.add(ding(1760, .5), L[5] + 1.15, -20)
[fx.add(s.pop() if i == 0 else step(1.8), L[6] + t, -9 - i * 3) for i, t in enumerate([.02, .28, .52, .68])]; fx.add(lp(rng.standard_normal(int(.7 * SR)), 500) * (.6 + .4 * np.sin(2 * np.pi * 11 * T(.7))), L[6] + .25, -21)
fx.add(ding(2093, .8), L[7] + .3, -14); fx.add(s.creak(.7), L[8] + .05, -13); fx.add(s.clang(1.4), sh(12) + .12, -5); fx.add(s.boom(.6, 90), sh(12) + .12, -8); [fx.add(nz(.05, 60, 3000), sh(12) + .2 + rng.random() * .8, -10) for _ in range(9)]; fx.add(s.creak(.5), sh(12) + .5, -20)
def res(x, r): return np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x)
for i, (dt, r) in enumerate([(.12, 1.0), (.22, .82), (.32, 1.22), (1.07, 1.0), (1.17, .82), (1.27, 1.22)]): hm.add(res(mmhm("B", "std"), r), L[9] + dt, -15 if i < 3 else -13)
for n, f in ((14, 1), (15, .85), (16, 1.3)): fx.add(res(s.pop(), f), sh(n), -7)
fx.add(paper(.2), sh(14) + .05, -12); fx.add(nz(.5, 2, 1800), sh(15) + .02, -17); [fx.add(ding(f, .5), sh(16) + .08 + i * .09, -17) for i, f in enumerate((1568, 2093, 1760))]
fx.add(s.pop(), sh(18), -6); fx.add(nz(.5, 5, 2500), sh(18) + .02, -17); fx.add(s.jingle(1.4), sh(18) + .08, -15); [fx.add(res(mmhm("B", (1.7, .25, 0, 0, .02, 1.3, 1)), r), sh(18) + .25 + i * .2, -24) for i, r in enumerate((1.1, 1.3, .95, 1.2))]
fx.add(s.whoosh(.35), D0 - .3, -10); fx.add(ding(1318), D0 + .02, -13); [fx.add(ding(f, .5), sh(20) + i * B, -15) for i, f in enumerate((1046, 1175, 1318, 1568))]; fx.add(s.whoosh(.8, False), sh(22), -14)
fx.add(ding(1318), L[15] + .02, -11); [fx.add(sweep(.12, 1500 + rng.random() * 700, 2300), L[15] + .78 + i * .06, -19) for i in range(5)]; fx.add(s.whoosh(.4), L[16] + .15, -9)
[fx.add(step(.7 + rng.random() * .8), L[16] + .2 + rng.random() * (sh(27) - L[16] - .3), -15 - rng.random() * 5) for _ in range(46)]; fx.add(s.creak(.6), L[16] + .4, -20)
[fx.add(pizz(n, 1.0) + .5 * cel(n, 1.0), sh(27) + .02, -8) for n in (48, 49, 54, 55, 61)]; fx.add(s.boom(.5, 80), sh(27) + .02, -10); fx.add(s.creak(.6), sh(27) + .2, -18)
fx.add(room(L[21] - L[18] + .3), L[18], -23); fx.add(sweep(.9, 130, 190), L[18] + .5, -27); fx.add(ding(880), L[18] + .55, -21)
sad = ding(784, 1.1); fx.add(res(sad, 1 - .05 * np.linspace(0, 1, 1)[0]), L[19] + .05, -14); fx.add(ding(739, 1.0), L[19] + .42, -16); fx.add(sweep(.4, 170, 130), L[19], -28)
[fx.add(step(.8), L[20] + .1 + t, -7) for t in (.25, .75)]; fx.add(room(2.6), L[21], -27)
[fx.add(ding(f, .15), L[21] + t, -19) for f, t in ((2400, .25), (1900, .31), (2700, 1.0))]; fx.add(paper(.3), sh(32), -9); fx.add(s.whoosh(.25), sh(32) - .06, -14); fx.add(s.pop(), sh(33), -14)
fx.add(sweep(2.2, 98, 131), L[24], -24); fx.add(s.jingle(1.6), sh(36), -21); [fx.add(s.boom(.6, 62), sh(37) + t, -9) for t in (.75, 1.05)]
fx.add(s.whoosh(.6), sh(38), -15); fx.add(nz(.8, .5, 900) * np.sin(np.pi * T(.8) / .8), sh(39) + .05, -23)
for i in range(5): fx.add(res(s.pop(), 1 - i * .06), sh(40) + .1 + i * .17, -9); fx.add(step(1.4), sh(40) + .1 + i * .17 + .5, -13)
[fx.add(ding(f, .6), sh(40) + .95 + i * .1, -12) for i, f in enumerate((1318, 1568, 2093))]; fx.add(nz(.5, 5, 2500), sh(41), -20)
[fx.add(step(1.3), L[29] + .15 + i * .5, -15) for i in range(4)]; fx.add(room(2.1), L[29], -29); fx.add(s.click(), L[30], -6)
fx.add(s.click(), L[31] - .02, -9); fx.add(s.boom(1.2, 55), L[31] + .44, -9); fx.add(s.whoosh(.4), L[31] + .02, -16); fx.add(paper(.3), sh(45) + .1, -11); fx.add(s.whoosh(.5), END - .5, -15)

for e in MM["events"]: hm.add(mmhm(VER, e["mood"]), L[e["line"]] + e["at"], {"soft": -4, "baby": -1.5}.get(e["mood"], 0))

# ---------- mix ----------
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", H / "voice.mp3", "-ac", "1", "-ar", str(SR), "-f", "f64le", "-"], capture_output=True, check=True).stdout
n = len(mu.buf); vo = np.zeros(n); r = np.frombuffer(raw)[:n]; vo[:len(r)] = r; vo *= .10 / np.sqrt(np.mean(vo[np.abs(vo) > .01] ** 2))
env = lambda x, k: np.clip(lp(np.abs(x), 5) / k, 0, 1)
du = 1 - .55 * env(vo, .05) ; du2 = 1 - .72 * env(hm.buf, .25) * (np.arange(n) / SR < D0) - .72 * env(hm.buf, .25) * (np.arange(n) / SR > L[14])
music = mu.buf * .70 * du * du2; sfx = fx.buf * .55 * (1 - .3 * env(vo, .05)); dn = 1 - .27 * ((np.arange(n) / SR > D0) & (np.arange(n) / SR < L[14])); music = music * dn; hum = hm.buf * .34 * dn
def verb(x, m=.12): o = x.copy(); [o.__setitem__(slice(int(d * SR), None), o[int(d * SR):] + x[:-int(d * SR)] * g * m) for d, g in ((.031, 1), (.047, .8), (.071, .6), (.103, .4), (.149, .25))]; return o
l = vo + hum + verb(music + sfx * .97); rr = vo + hum + verb(music * .97 + sfx, .16)
y = np.tanh(np.stack([l, rr], 1)[: int(END * SR)] * 1.25) / 1.25; y[-int(.03 * SR):] *= np.linspace(1, 0, int(.03 * SR))[:, None]
db = lambda x, m: 20 * np.log10(np.sqrt(np.mean(x[m] ** 2)) + 1e-9); m = env(vo, .05)[: n] > .5; print("voice %.1f  music-under-voice %.1f  sfx-under-voice %.1f  hum %.1f dB" % (db(vo, m), db(music, m), db(sfx, m), db(hum, env(hm.buf, .25) > .4)))
f = ["ffmpeg", "-y", "-v", "error", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-"]; import re
p = subprocess.run(["ffmpeg", "-f", "f64le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], input=y.tobytes(), capture_output=True).stderr.decode(); j = json.loads(p[p.rindex("{"):])
g = -14 - float(j["input_i"]); subprocess.run(f + ["-af", f"volume={g}dB,alimiter=limit=0.80:level=false:attack=2:release=60", "-b:a", "256k", H / f"mix-{VER}.mp3"], input=y.tobytes(), check=True); print("gain", round(g, 1), "len", len(y) / SR)
