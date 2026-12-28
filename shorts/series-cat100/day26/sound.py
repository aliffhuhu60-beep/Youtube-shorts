"""Day 26 sound: the locked shelter, the chain, the purr, the three knocks. Every effect sits on a cue from shots.js."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Sound(H); fx, mu = S.fx, S.mu

def noise(d): return R.standard_normal(int(d * SR))
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (f > lo) * (f < hi); return np.fft.irfft(X, len(x))  # keeps odd lengths
def norm(x): return x / (np.abs(x).max() + 1e-9)
def put(o, x, at, g=1.0): a = int(at * SR); x = x[:max(0, len(o) - a)]; o[a:a + len(x)] += x * g
def ring(d, parts):
    """Struck metal: (frequency, level, decay) partials plus a short hit transient."""
    t = t_(d); o = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * q) for f, a, q in parts)
    return o + bp(noise(d), 300, 5000) * np.exp(-t * 70) * .8

def lowpass_fast(x, c): X = np.fft.rfft(x); X[np.fft.rfftfreq(len(x), 1 / SR) > c] = 0; return np.fft.irfft(X, len(x))
# ---- the door ----
def wheel(d=.62):
    """Iron hand wheel: grinding iron with ratchet teeth."""
    t = t_(d); o = bp(noise(d), 180, 1400) * (.55 + .45 * np.sin(2 * np.pi * 13 * t)) * .5 + .18 * np.sin(2 * np.pi * (210 + 25 * np.sin(2 * np.pi * 3 * t)) * t)
    for a in np.arange(.02, d - .08, .085): put(o, ring(.08, [(830, .5, 45), (1910, .3, 60)]), a, .7)
    return norm(o) * env(len(t), .03, .08)
def clunk():
    """Two heavy steel bolts slamming home over a low thud."""
    o = np.zeros(int(1.3 * SR)); b = ring(1.2, [(148, 1, 5), (311, .8, 7), (577, .55, 9), (1240, .35, 14), (2630, .2, 20)])
    put(o, b, 0); put(o, b, .09, .7); put(o, thud(.8, 62), 0, 2.2); return norm(o)
def paw(i): o = thud(.16, 150 + 30 * (i % 2)) * .7; put(o, bp(noise(.07), 2000, 9000) * np.exp(-t_(.07) * 45), 0, .9); return norm(o) * (2.8 if i in (5, 6) else 1)  # 5, 6 fall under the narrator
def bonk():
    """Metal colander into a steel door."""
    o = np.zeros(int(1.6 * SR)); put(o, clang(1.6), 0, 1.3); put(o, ring(1.1, [(196, 1, 5), (452, .7, 6), (905, .4, 9)]), 0, .7); put(o, thud(.7, 70), 0, 1.6); put(o, ring(.9, [(2900, .9, 5), (4350, .6, 7), (6200, .4, 9)]), 0, 1.0); return norm(o)

# ---- the infection ----
def fizz(d=1.6, up=True):
    """Wet crackle spreading over skin; up=False is the same sound dying away."""
    r = np.random.default_rng(5); o = np.zeros(int(d * SR)); at = 0.0
    while at < d - .05:
        k = at / d; n = r.uniform(.008, .022); f = r.uniform(600, 1800) * (1 + .8 * (k if up else 1 - k)); tt = t_(n)
        put(o, np.sin(2 * np.pi * (f * tt + 9000 * tt * tt)) * np.sin(np.pi * tt / n), at, r.uniform(.4, 1))
        at += r.uniform(.008, .03) if up else r.uniform(.012, .03) + .09 * k * k
    t = t_(d); o += bp(noise(d), 2500, 7500) * .12; e = (.55 + .45 * t / d) if up else (1 - t / d) ** 1.4
    return norm(o * e) * env(len(t), .02, .1)
def heart():
    o = heartbeat(.6); t = t_(.6)
    for dt, a in ((0, 1.0), (.18, .7)):
        q = np.clip(t - dt, 0, None); o += a * .6 * np.sin(2 * np.pi * 118 * q) * np.exp(-q * 22) * (t >= dt)
    return o

# ---- chain, cuff, knees ----
def chain(d=.8, n=11, seed=3):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for a in np.sort(r.uniform(0, d * .65, n)):
        f = r.uniform(1100, 2100); put(o, ring(.16, [(f, .8, 28), (f * 1.73, .5, 36), (f * 2.9, .3, 45)]), a, r.uniform(.5, 1))
    put(o, ring(.3, [(640, .8, 14), (1490, .6, 18), (3200, .3, 26)]), 0); return norm(o)
def shackle():
    o = np.zeros(int(.6 * SR)); put(o, click(.08), 0, .8); put(o, ring(.5, [(980, 1, 8), (2350, .7, 10), (4100, .35, 14)]), .045); return norm(o)
def kneel():
    """A heavy body drops to its knees on floorboards."""
    o = np.zeros(int(.9 * SR)); put(o, thud(.6, 72), 0, 1.6); put(o, thud(.5, 110), .11, 1.1)
    put(o, ring(.35, [(185, .7, 14), (340, .45, 18)]), 0, .7); put(o, creak(.55), .15, .35); return norm(o)
def shuffle(i): d = .24; return norm(bp(noise(d), 350, 2800) * np.sin(np.pi * t_(d) / d) ** 2 * (.5 + .5 * np.abs(np.sin(2 * np.pi * (11 + i) * t_(d)))) + thud(d, 130) * .12)

# ---- Bean ----
def tiny(f=170): o = thud(.2, f) * .8; put(o, bp(noise(.08), 300, 2200) * np.hanning(int(.08 * SR)), 0, .5); return norm(o)
def purring(d, rate=25.5, tone=1.0, seed=2):
    """Warm cat purr: pulse harmonics a phone speaker can carry, breathing in and out."""
    r = np.random.default_rng(seed); t = t_(d); ph = 2 * np.pi * np.cumsum(rate * (1 + .05 * np.sin(2 * np.pi * .75 * t))) / SR
    x = sum(np.sin(ph * h + r.uniform(0, 6)) * np.exp(-((h * rate - 190 * tone) / (170 * tone)) ** 2) for h in range(2, 30))
    pulse = np.maximum(0, np.sin(ph)) ** .6
    x = norm(x) * .7 + norm(bp(r.standard_normal(len(t)), 120 * tone, 700 * tone) * pulse) * .75
    breathe = .78 + .22 * np.sin(2 * np.pi * t / 1.75)
    return norm(x * breathe) * env(len(t), .12, .25)
def stop():
    """The fizz dies."""
    o = fizz(.8, up=False); t = t_(.8); o += np.sin(2 * np.pi * np.cumsum(900 * np.exp(-t * 2.2)) / SR) * np.exp(-t * 3) * .25; return norm(o)
def magic():
    o = np.zeros(int(2.2 * SR))
    for i, f in enumerate((523.25, 659.25, 783.99, 987.77, 1318.5)):
        tt = t_(1.6); put(o, (np.sin(2 * np.pi * f * tt) + .25 * np.sin(2 * np.pi * f * 2.004 * tt)) * np.exp(-tt * 2.6) * env(len(tt), .02, .2), i * .11)
    return norm(o)
def many_purrs(d=2.7):
    o = np.zeros(int(d * SR))
    for i, (rate, tone) in enumerate([(21, .75), (24, .95), (26, 1.1), (28.5, 1.35), (31, 1.6), (23, 1.9)]): put(o, purring(d - i * .08, rate, tone, seed=10 + i), i * .08, .8)
    return norm(o)

# ---- the knocks and the humming ----
def knock():
    """Slow heavy fist on a thick steel door, heard from the inside."""
    o = np.zeros(int(.48 * SR)); put(o, ring(.48, [(96, 1, 9), (143, .9, 10), (232, .7, 12), (388, .45, 16), (610, .2, 22)]), 0); put(o, thud(.45, 68), 0, 1.8)
    return norm(lowpass_fast(o, 1900)) * env(len(o), .002, .06)
def lullaby(d):
    """A woman humming a slow lullaby behind the door, one breath-like line, with a thin echo."""
    notes = [(392, .55), (330, .55), (349, .4), (330, .4), (294, .75), (330, .45), (262, 1.0)]; tot = sum(n[1] for n in notes); f0, amp = [], []; a = 0.0
    for f, q in notes:
        k, w = a / tot, q / tot; f0 += [(k + .12 * w, f), (k + .9 * w, f)]; amp += [(k + .03 * w, .45), (k + .3 * w, 1), (k + .85 * w, .8)]; a += q
    f0 = [(0, notes[0][0])] + f0 + [(1, notes[-1][0])]; amp = [(0, 0)] + amp + [(1, 0)]
    x = sing(d, f0, [(0, "m"), (.5, "u"), (1, "m")], F=MANF, amp=amp, breath=.04, jit=.006, tilt=1.1, seed=8); x *= 1 + .12 * np.sin(2 * np.pi * 4.8 * t_(d))
    o = np.zeros(len(x) + int(.6 * SR)); put(o, x, 0); put(o, x, .17, .3); put(o, x, .34, .14); return norm(lowpass_fast(o, 2400))
def boompop(f=52):
    """Pop-in with a low boom under it; the upper partials keep it audible on a phone."""
    o = boom(1.2, f) * .7; put(o, pop(), .08, 1.0); put(o, ring(.7, [(f * 3.9, .5, 6), (f * 31, .55, 7), (f * 57, .4, 9)]), .08, .8)
    t = t_(.6); put(o, (np.sin(2 * np.pi * f * 64 * t) + .7 * np.sin(2 * np.pi * f * 97 * t)) * np.minimum(1, t / .12) * np.exp(-t * 3), .06, .9); return norm(o)

# ---- music ----
def pad(a, b, chord): return warm(float(S.s[b] - S.s[a]) + .5, chord)
mu(drone(float(S.s[3]) + .3, root=46), 0, 0, 1); S.beat(0, 3, 132, -7)
mu(pad(5, 7, (261.6, 329.6, 392, 493.9)), 5, -.1, -2); mu(pad(7, 8, (293.7, 370, 440, 554.4)), 7, -.2, -1); mu(pad(8, 9, (261.6, 329.6, 392, 523.3)), 8, -.2, -1)
mu(drone(float(S.s[12] - S.s[10]) + .4, root=43), 10, -.2, 1)
S.hush(3, 0, 3, S.d[3], -60)    # silence while the man speaks
S.hush(9, .1, 9, S.d[9], -45)   # nothing under the knocks
mu(jingle(2.4), 12, .05, 1)

# ---- effects, on the cues ----
if S.has("wheel"): S.cue("wheel", wheel(), -2)
if S.has("clunk"): S.cue("clunk", clunk(), 3)
if S.has("run"): S.cue("run", paw, 3.5)
if S.has("bonk"): S.cue("bonk", bonk(), 3); S.act("biscuit", "yowl", "bonk", -3, .12, d=.6)

S.cue("fizz", fizz(), -5); S.cue("heart", heart(), 1)
S.act("shambler", "groan", "growl", 1, d=1.2, f=60)
S.cue("swish", whoosh(.35), -7); S.cue("chain", chain(), -3); S.cue("shackle", shackle(), 4); S.cue("kneel", kneel(), 0)
S.cue("rattle", chain(.9, 16, seed=9), -5)
S.cue("shuffle", shuffle, 1); S.cue("bell", bell(1.0, 2350), -8); S.act("bean", "ask", "ask", -2)
S.cue("hop", tiny(190), -8); S.cue("settle", tiny(190), -2)
PL = [1.4, 1.95, 1.95, 2.05, 1.6]
S.cue("purr", lambda i: purring(PL[min(i, len(PL) - 1)], seed=2 + i), -2)
S.cue("stop", stop(), -4); S.cue("magic", magic(), -5)
S.cue("purrs", many_purrs(), 4); S.cue("choir", warm(1.9, (261.6, 329.6, 392, 523.3, 659.3)) * 1.6, -5)
S.act("biscuit", "yowl", "gasp", -5, d=.32); S.cue("gasp", bp(noise(.22), 900, 4500) * np.linspace(0, 1, int(.22 * SR)) ** 2 * .5, -8, -.14, soft=True)
S.cue("knock", knock(), 0)
h0 = S.cues("hum")[0]; hm = lullaby(float(S.s[12]) - h0 - .1); th = h0 + t_(len(hm) / SR)[:len(hm)]
hm = hm[:min(len(hm), len(th))]; th = th[:len(hm)]; hm = hm * np.interp(th, [S.cues("card")[0] - .12, S.cues("card")[0], S.cues("pill")[0] + .35, S.cues("pill")[0] + .6], [1, .45, .45, 1])   # make room for the two pops
S.cue("hum", hm, -5)
S.cue("card", boompop(52), 2); S.cue("pill", boompop(68), 2)
S.cue("leap", leap(), -7); S.cue("press", click(), 0); S.cue("ding", bell(1.3, 2100), -6)
S.write()
