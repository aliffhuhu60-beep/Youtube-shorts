"""Day 27 sound: the voice at the door, the bent steel, the cheek rub, the other hands. Every effect sits on a cue from shots.js."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Sound(H); fx, mu = S.fx, S.mu
def c(name, i=0): return S.cues(name)[i]

def noise(d): return R.standard_normal(int(d * SR))
def norm(x): return x / (np.abs(x).max() + 1e-9)
def put(o, x, at, g=1.0): a = int(at * SR); x = x[:max(0, len(o) - a)]; o[a:a + len(x)] += x * g
def ring(d, parts):
    """Struck metal: (frequency, level, decay) partials plus a short hit transient."""
    t = t_(d); o = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t * q) for f, a, q in parts)
    return o + bp(noise(d), 300, 5000) * np.exp(-t * 70) * .8

def tail(x, d, lo, hi, level=.5, seed=12):
    """Rattle that rings on after a hit, so it still reads while the narrator is talking."""
    r = np.random.default_rng(seed); t = t_(d); o = np.zeros(max(len(x), len(t))); put(o, x, 0)
    y = bp(r.standard_normal(len(t)), lo, hi) * (.65 + .35 * np.sin(2 * np.pi * 27 * t)) * np.sin(np.pi * np.clip(t / d, 0, 1) ** .7)
    put(o, norm(y), 0, level); return norm(o)

# ---- shared with Day 26: chain, purr, paws, knock, the lullaby ----
def chain(d=.8, n=11, seed=3):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for a in np.sort(r.uniform(0, d * .65, n)):
        f = r.uniform(1100, 2100); put(o, ring(.16, [(f, .8, 28), (f * 1.73, .5, 36), (f * 2.9, .3, 45)]), a, r.uniform(.5, 1))
    put(o, ring(.3, [(640, .8, 14), (1490, .6, 18), (3200, .3, 26)]), 0); return norm(o)
def tiny(f=170): o = thud(.2, f) * .8; put(o, bp(noise(.08), 300, 2200) * np.hanning(int(.08 * SR)), 0, .5); return norm(o)
def paw(i): o = thud(.16, 150 + 30 * (i % 2)) * .7; put(o, bp(noise(.07), 2000, 9000) * np.exp(-t_(.07) * 45), 0, .9); return norm(o)
def purring(d, rate=25.5, tone=1.0, seed=2):
    """Warm cat purr: pulse harmonics a phone speaker can carry, breathing in and out."""
    r = np.random.default_rng(seed); t = t_(d); ph = 2 * np.pi * np.cumsum(rate * (1 + .05 * np.sin(2 * np.pi * .75 * t))) / SR
    x = sum(np.sin(ph * h + r.uniform(0, 6)) * np.exp(-((h * rate - 190 * tone) / (170 * tone)) ** 2) for h in range(2, 30))
    pulse = np.maximum(0, np.sin(ph)) ** .6
    x = norm(x) * .7 + norm(bp(r.standard_normal(len(t)), 120 * tone, 700 * tone) * pulse) * .75
    breathe = .78 + .22 * np.sin(2 * np.pi * t / 1.75)
    return norm(x * breathe) * env(len(t), .12, .25)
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

# ---- the title and the voice ----
def boomhit():
    o = boom(1.4, 55); put(o, thud(.8, 70), 0, 1.4); put(o, ring(.9, [(208, .8, 5), (437, .6, 7), (1650, .35, 9), (3300, .25, 12)]), 0, .8); return norm(o)
def unease():
    """Small wrong note: two close high tones beating, over a low swell."""
    t = t_(1.0); o = sum(a * np.sin(2 * np.pi * f * t) for f, a in ((740, 1), (784, .9), (1480, .35), (2217, .2))) * np.minimum(1, t / .06) * np.exp(-t * 2.8)
    return norm(o + .3 * np.sin(2 * np.pi * 185 * t) * np.sin(np.pi * t)) * env(len(t), .02, .2)
def dinner_echo():
    """The spoken "Dinner time!" bouncing round the vault, plus a faint two-note sing-song."""
    v, r = sf.read(H / "voice.mp3"); v = v.mean(axis=1) if v.ndim > 1 else v; q = json.loads((H / "segs.json").read_text())[0]
    v = v[int(q["t"] * r):int((q["t"] + q["d"]) * r)]; v = norm(np.interp(np.arange(int(len(v) * SR / r)) / SR, np.arange(len(v)) / r, v))
    o = np.zeros(len(v) + int(1.2 * SR))
    for i, (dt, a) in enumerate(((.17, .55), (.34, .4), (.53, .28), (.74, .18), (.98, .1))): put(o, bp(v, 350, 3200 - 350 * i), dt, a)
    for dt, f in ((q["d"] - .1, 659.3), (q["d"] + .25, 523.3)):
        t = t_(.7); put(o, np.sin(2 * np.pi * f * t * (1 + .002 * np.sin(2 * np.pi * 5 * t))) * np.exp(-t * 4) * env(len(t), .04, .2), dt, .3)
    return norm(o)

# ---- the flop and the note ----
def squash():
    """Cartoon squash: falling boing, soft body thud, colander clank."""
    o = np.zeros(int(1.2 * SR)); t = t_(.35); put(o, np.sin(2 * np.pi * np.cumsum(520 * np.exp(-t * 6) + 90 + 40 * np.sin(2 * np.pi * 22 * t)) / SR) * np.exp(-t * 7), 0, .9)
    put(o, thud(.5, 85), 0, 1.6); put(o, clang(1.0), .04, .9); return norm(o)
def dingsmall(): return norm(ring(.8, [(1870, 1, 6), (2950, .6, 9), (4620, .35, 13)]))
def rustle(d=.55, seed=4):
    r = np.random.default_rng(seed); o = bp(r.standard_normal(int(d * SR)), 1800, 9000) * .2 * np.sin(np.pi * t_(d) / d)
    for a in r.uniform(0, d - .05, 26): n = int(r.uniform(.006, .03) * SR); put(o, bp(r.standard_normal(n), 1200, 10000) * np.hanning(n), a, r.uniform(.4, 1.2))
    return norm(o)

# ---- the door gives way ----
def bang():
    """Something huge rams the steel door."""
    o = np.zeros(int(2.0 * SR)); put(o, ring(1.9, [(73, 1, 2.6), (131, .9, 3), (219, .8, 3.5), (367, .65, 5), (598, .5, 6), (1130, .4, 9), (2450, .3, 14)]), 0)
    put(o, boom(1.6, 80), 0, 2.0); put(o, bp(noise(.3), 100, 6000) * np.exp(-t_(.3) * 16), 0, 1.5); return norm(np.tanh(norm(o) * 2.6))
def bend():
    """Steel groaning, then buckling."""
    d = .9; t = t_(d); ph = 2 * np.pi * np.cumsum(190 - 90 * t / d + 22 * np.sin(2 * np.pi * 7 * t)) / SR
    o = sum(np.sin(ph * h) / h ** .6 for h in (1, 2, 3, 5, 8, 11)) * (.6 + .4 * np.sign(np.sin(2 * np.pi * 34 * t)))
    o = norm(o) * env(len(t), .04, .25); put(o, ring(.4, [(420, 1, 9), (980, .6, 12), (2100, .35, 16)]), .12, .8); put(o, ring(.3, [(310, 1, 12), (760, .6, 15)]), .4, .6); return norm(o)
def squeak(d=1.1, seed=6):
    """Wet fingers dragging on steel: stick-slip squeals and squelches."""
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for at in (0, .3, .58, .82):
        n = .26; t = t_(n); f = r.uniform(900, 1500) * (1 + .5 * t / n + .08 * np.sin(2 * np.pi * 31 * t))
        ph = 2 * np.pi * np.cumsum(f) / SR; put(o, (np.sin(ph) + .5 * np.sin(2 * ph) + .25 * np.sin(3 * ph)) * np.sin(np.pi * t / n), at, r.uniform(.7, 1))
        put(o, bp(noise(.14), 400, 2600) * np.abs(np.sin(2 * np.pi * 24 * t_(.14))) * np.hanning(int(.14 * SR)), at + .03, .7)
    return norm(o)

# ---- the note and the photo ----
def photo():
    o = np.zeros(int(.6 * SR)); t = t_(.32); put(o, bp(noise(.32), 900, 7000) * np.sin(np.pi * t / .32) ** 2, 0, .8); put(o, click(.08), .28, 1.2); put(o, tiny(260), .28, .5); return norm(o)
def warmhit():
    """Tender chord, rolled, with soft chime tops."""
    o = np.zeros(int(2.4 * SR)); put(o, warm(2.4, (261.6, 329.6, 392, 493.9)), 0, 1.6)
    for i, f in enumerate((523.3, 659.3, 784, 987.8, 1318.5)):
        t = t_(1.5); put(o, np.sin(2 * np.pi * f * t) * np.exp(-t * 3) * env(len(t), .01, .2), i * .09, .45)
    return norm(o)

# ---- the cheek and the chin ----
def furrub(d=.9):
    t = t_(d); o = bp(noise(d), 700, 4200) * np.sin(np.pi * np.clip((t % .42) / .42, 0, 1)) ** 2; return norm(o) * env(len(t), .03, .1)
def dying():
    """The scraping slows down and stops."""
    d = .75; o = np.zeros(int(d * SR)); at, n = 0.0, .09
    for i in range(5):
        t = t_(n); put(o, (bp(noise(n), 1200, 4800) + .5 * np.sin(2 * np.pi * np.cumsum(1300 - 130 * i + 0 * t) / SR)) * np.sin(np.pi * t / n), at, .75 ** i); at += n + .015 * i; n *= 1.12
    return norm(o)
def scratch(i):
    """Gentle fingernail through fur: a few fine ticks over a soft brush."""
    r = np.random.default_rng(40 + i); d = .24; o = bp(r.standard_normal(int(d * SR)), 1500, 6500) * np.sin(np.pi * t_(d) / d) ** 2 * .6
    for a in np.arange(.02, .2, .026): n = int(.008 * SR); put(o, bp(r.standard_normal(n), 2500, 9000) * np.hanning(n), a, r.uniform(.8, 1.5))
    return norm(o)

# ---- the other hands ----
def slap(seed=1):
    """A heavy dead hand slaps flat on steel."""
    r = np.random.default_rng(seed); k = r.uniform(.85, 1.2); o = np.zeros(int(.7 * SR)); put(o, bp(r.standard_normal(int(.09 * SR)), 500, 6000) * np.exp(-t_(.09) * 40), 0, 1.8)
    put(o, ring(.65, [(128 * k, 1, 8), (287 * k, .8, 10), (540 * k, .5, 13), (1350 * k, .3, 18)]), 0); put(o, thud(.4, 90 * k), 0, 1.4); return norm(o)
def yankfx():
    o = np.zeros(int(.5 * SR)); put(o, norm(whoosh(.35)), 0, 1.0); put(o, tiny(200), .28, .8); return norm(o)
def hinge():
    o = np.zeros(int(1.0 * SR)); put(o, norm(creak(.95)), 0, 1.0); t = t_(.9); ph = 2 * np.pi * np.cumsum(340 + 260 * t + 30 * np.sin(2 * np.pi * 11 * t)) / SR
    put(o, (np.sin(ph) + .5 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * env(len(t), .1, .15), .05, .6); put(o, ring(.25, [(1500, 1, 18), (3100, .6, 22)]), .6, 1.0); return norm(o)
def fall():
    """The whole steel door comes down on the wooden floor, bounces, settles in dust."""
    o = np.zeros(int(3.2 * SR)); b = bang()
    put(o, b, 0, 1.6); put(o, boom(2.2, 60), 0, 1.6); put(o, crash(1.6), 0, 1.3); put(o, b[:int(.8 * SR)], .26, .5); put(o, crash(.7, 250, 4000), .26, .6); put(o, b[:int(.5 * SR)], .45, .22)
    t = t_(2.8); put(o, bp(noise(2.8), 150, 2500) * np.exp(-t * 1.4) * np.minimum(1, t / .2), .1, .35)
    return norm(np.tanh(norm(o) * 2.4)) * env(len(o), .001, .5)

# ---- music ----
def until(x, sec): x = x[:int(sec * SR)].copy(); return x * env(len(x), .05, .06)
t_bang, t_slap = c("bang"), c("slap"); s = S.s
# lines 1-5: uneasy drone + pulse, gone just before the bang
mu(until(drone(t_bang + .5, root=46), t_bang - .14), 0, 0, 1); mu(until(pulse_track(t_bang, bpm=112), t_bang - .14), 0, 0, -8)
# line 6: one low held note
d6 = float(s[6] - s[5]) + .2; t = t_(d6); mu((np.sin(2 * np.pi * 73.4 * t) + .5 * np.sin(2 * np.pi * 146.8 * t) + .2 * np.sin(2 * np.pi * 220.5 * t)) * env(len(t), .3, .3), 5, 0, -4)
# lines 7-9: warm pad, cut dead at the slap
w = np.zeros(int((t_slap - s[6]) * SR))
for a, b, ch in ((6, 7, (261.6, 329.6, 392, 493.9)), (7, 8, (293.7, 370, 440, 554.4)), (8, 9, (261.6, 329.6, 392, 523.3))):
    put(w, warm(float(s[b] - s[a]) + .7, ch), float(s[a] - s[6]))
mu(w * env(len(w), .25, .008), 6, 0, -1)
# lines 10-11: fast pulse; 12: dark drone; 13: jingle
run_from = t_slap + .25; mu(until(pulse_track(float(s[11]), bpm=176), c("fall") - run_from), 9, float(run_from - s[9]), -4)
mu(until(drone(float(s[12] - s[11]) + .4, root=41), float(s[12] - s[11])), 11, 0, 2)
mu(jingle(2.4), 12, .05, 1)
S.hush(8, float(c("still") - s[8]), 8, float(c("scratch") - s[8]) - .1, -14)   # the scraping dies, the room holds its breath

# ---- effects, on the cues ----
S.cue("boomhit", tail(boomhit(), .6, 2800, 6500, .75), 3)
hm = lullaby(8.0)[:int(3.3 * SR)]; hm = hm * env(len(hm), .01, .5); S.cue("hum", hm, 4)
S.cue("song", unease(), -4)
S.cue("sing", dinner_echo(), -9, soft=True)
S.act("biscuit", "trill", "yum", -2, d=.45)
S.cue("run", lambda i: tail(paw(i), .15, 3000, 8000, .55, 30 + i), 1)
S.cue("flop", tail(squash(), .5, 2900, 6000, .5), 2); S.act("biscuit", "strain", "flop", -1, .08, d=.55)
S.cue("hatdrop", dingsmall(), -5)
S.cue("paper", rustle(), 2)
S.cue("bang", bang(), 4)
S.cue("bend", bend(), 0)
S.cue("squeeze", squeak(), -3)
S.act("sage", "hiss", "hiss", 0, d=.85); S.act("sage", "growl", "hiss", -4, d=1.0)
S.cue("rattle", chain(.9, 16, seed=9), -4)
S.cue("photo", photo(), -1)
S.cue("warm", warmhit(), -3)
S.cue("paws", lambda i: tail(tiny(190 + 25 * (i % 2)), .2, 3000, 7500, .5, 50 + i), 0)
S.cue("bell", bell(1.0, 2350), -1)
S.cue("rub", furrub(), -1); S.act("bean", "trill", "rub", -4, .12)
# one unbroken purr: each piece overlaps the next, the last one stops at the slap
P = S.cues("purr"); ends = P[1:] + [t_slap]
S.cue("purr", lambda i: purring(float(ends[i] - P[i]) + (.3 if i < len(P) - 1 else .02), tone=2.2, seed=2 + i), 2)
S.cue("still", dying(), -3)
S.cue("scratch", scratch, -4)
S.act("bean", "ask", "happy", -2, d=.4)
S.cue("slap", tail(slap(), .55, 2800, 7000, .7), 3)
S.act("shambler", "groan", "zgroan", 0, d=1.4, f=62)
S.cue("yank", yankfx(), -1); S.act("bean", "yowl", "yank", -3, .05, d=.38)
BANDS = ((1700, 2400), (2900, 3700), (4200, 5200), (5800, 7200), (7800, 9500), (11000, 13000))   # one band per hand, so six quick slaps stay six
S.cue("slaps", lambda i: tail(slap(i + 2)[:int(.24 * SR)] * env(int(.24 * SR), .001, .06), .2, *BANDS[i], 1.9, 60 + i), 4)
S.cue("creak", hinge(), -1)
S.cue("fall", fall(), 6)
S.cue("card", boompop(52), 2); S.cue("pill", boompop(68), 2)
for i, (dt, f, g) in enumerate(((0, 70, -3), (.35, 95, -3), (.7, 54, -3))): S.act("shambler", "groan", "groans", g, dt, d=1.3, f=f, seed=20 + i)
S.cue("leap", leap(), -5); S.cue("press", click(), 0); S.cue("ding", bell(1.3, 2100), -1)
S.write()
