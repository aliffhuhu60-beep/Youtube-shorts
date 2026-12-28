"""Day 28 sound: the horde, the woman who holds them back, the snapped chain, the smoke, the lift. Every effect sits on a cue from shots.js."""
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

# ---- shared with Days 26-27: chain, paws, hand slaps, the door ----
def chain(d=.8, n=11, seed=3):
    r = np.random.default_rng(seed); o = np.zeros(int(d * SR))
    for a in np.sort(r.uniform(0, d * .65, n)):
        f = r.uniform(1100, 2100); put(o, ring(.16, [(f, .8, 28), (f * 1.73, .5, 36), (f * 2.9, .3, 45)]), a, r.uniform(.5, 1))
    put(o, ring(.3, [(640, .8, 14), (1490, .6, 18), (3200, .3, 26)]), 0); return norm(o)
def tiny(f=170): o = thud(.2, f) * .8; put(o, bp(noise(.08), 300, 2200) * np.hanning(int(.08 * SR)), 0, .5); return norm(o)
def paw(i): o = thud(.16, 150 + 30 * (i % 2)) * .7; put(o, bp(noise(.07), 2000, 9000) * np.exp(-t_(.07) * 45), 0, .9); return norm(o)
def slap(seed=1):
    """A heavy dead hand slaps flat on wood and steel."""
    r = np.random.default_rng(seed); k = r.uniform(.85, 1.2); o = np.zeros(int(.7 * SR)); put(o, bp(r.standard_normal(int(.09 * SR)), 500, 6000) * np.exp(-t_(.09) * 40), 0, 1.8)
    put(o, ring(.65, [(128 * k, 1, 8), (287 * k, .8, 10), (540 * k, .5, 13), (1350 * k, .3, 18)]), 0); put(o, thud(.4, 90 * k), 0, 1.4); return norm(o)
def boompop(f=52):
    """Pop-in with a low boom under it; the upper partials keep it audible on a phone."""
    o = boom(1.2, f) * .7; put(o, pop(), .08, 1.0); put(o, ring(.7, [(f * 3.9, .5, 6), (f * 31, .55, 7), (f * 57, .4, 9)]), .08, .8)
    t = t_(.6); put(o, (np.sin(2 * np.pi * f * 64 * t) + .7 * np.sin(2 * np.pi * f * 97 * t)) * np.minimum(1, t / .12) * np.exp(-t * 3), .06, .9); return norm(o)

# ---- the horde and the hold ----
def bighit():
    o = boom(1.6, 55); put(o, thud(.9, 70), 0, 1.6); put(o, crash(.6, 150, 4000), 0, .6); put(o, ring(1.0, [(104, 1, 4), (208, .8, 5), (437, .6, 7), (1650, .35, 9), (3300, .25, 12)]), 0, .9); return norm(np.tanh(norm(o) * 2))
def drag(i):
    """Many heavy feet: staggered stomps, each followed by a shoe dragging on boards."""
    r = np.random.default_rng(70 + i); o = np.zeros(int(.6 * SR))
    for k in range(5):
        at = k * .075 + r.uniform(0, .04); d = .2; put(o, thud(.3, r.uniform(68, 115)), at, r.uniform(.8, 1.3))
        put(o, bp(r.standard_normal(int(d * SR)), 500, 3800) * np.sin(np.pi * t_(d) / d) ** 2 * (.5 + .5 * np.abs(np.sin(2 * np.pi * 23 * t_(d)))), at + .05, .35)
    return norm(o)
def turnfx():
    """Cloth and a heavy body swinging round."""
    d = .55; o = np.zeros(int(.8 * SR)); put(o, norm(whoosh(d)), 0, .9); put(o, norm(bp(noise(d), 1500, 7000) * np.sin(np.pi * t_(d) / d) ** 2 * (.5 + .5 * np.abs(np.sin(2 * np.pi * 15 * t_(d))))), 0, .7); put(o, tiny(140), .42, .8); return norm(o)
def holdfx():
    """Bodies pile into her back: thuds, then the door frame cracks and groans."""
    o = np.zeros(int(1.5 * SR))
    for at, f, g in ((0, 75, 1.6), (.09, 100, 1.1), (.19, 62, 1.3)): put(o, thud(.6, f), at, g)
    put(o, slap(7), 0, .9); put(o, slap(9), .11, .7); put(o, crash(.7, 200, 4500), .03, .6); put(o, norm(creak(.9)), .25, .8); return norm(o)
def shove(i):
    o = np.zeros(int(.45 * SR)); put(o, thud(.3, 95 + 15 * i), 0, 1.4); put(o, bp(noise(.12), 700, 5000) * np.exp(-t_(.12) * 25), 0, 1.0); return tail(norm(o), .28, 3000, 6000, .45, 80 + i)

# ---- the chain and the smoke ----
def snapfx():
    """A steel link gives way: hard crack, then a bright ringing shard."""
    o = np.zeros(int(1.2 * SR)); put(o, bp(noise(.05), 1000, 16000) * np.exp(-t_(.05) * 90), 0, 3.0); put(o, ring(1.1, [(1420, 1, 6), (2780, .9, 7), (4350, .7, 8), (6900, .5, 10), (9800, .3, 14)]), .008, 1.2); put(o, thud(.3, 120), 0, .8); return norm(np.tanh(norm(o) * 2.2))
def links():
    """Loose links bouncing across floorboards."""
    r = np.random.default_rng(17); o = np.zeros(int(1.0 * SR))
    for i, at in enumerate((0, .09, .15, .26, .33, .4, .5, .58, .7, .78)):
        f = r.uniform(1800, 3600); put(o, ring(.14, [(f, .9, 35), (f * 1.62, .6, 45), (f * 2.4, .4, 55)]), at, .93 ** i); put(o, tiny(r.uniform(230, 340)), at, .6 * .9 ** i)
    return norm(o)
def toss():
    o = np.zeros(int(.6 * SR)); put(o, norm(whoosh(.45)), 0, 1.0); t = t_(.45); put(o, np.sin(2 * np.pi * np.cumsum(500 + 1800 * np.sin(np.pi * t / .45)) / SR) * np.sin(np.pi * t / .45) ** 2, 0, .2); return tail(norm(o), .45, 2800, 6500, .5, 18)
def smokepop():
    o = np.zeros(int(1.3 * SR)); put(o, bp(noise(.2), 200, 12000) * np.exp(-t_(.2) * 22), 0, 2.0); put(o, boom(1.1, 85), 0, 1.6); put(o, norm(pop()), 0, 1.2); put(o, ring(.5, [(310, .8, 10), (905, .5, 14), (3100, .3, 18)]), 0, .7); return norm(np.tanh(norm(o) * 2.4))
def gas(d=2.5):
    t = t_(d); o = bp(noise(d), 2600, 11000) * (.85 + .15 * np.sin(2 * np.pi * 7 * t)) + .35 * bp(noise(d), 700, 2400); return norm(o * np.minimum(1, t / .04) * (1 - t / d) ** 1.5)

# ---- eyes and eyelid ----
def ting(i):
    """One tiny bell per pair of eyes, each a step higher."""
    f = (1046.5, 2093, 4186, 8372)[i]; t = t_(.55); o = (np.sin(2 * np.pi * f * t) + .15 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 12)) * np.exp(-t * 8) * env(len(t), .003, .1); return norm(o)
def lid(i):
    """Soft little wet slide: a smooth glide with two tiny bubbles, cute."""
    d = .42; t = t_(d); ph = 2 * np.pi * np.cumsum(520 + 700 * (t / d) ** 1.3 + 25 * np.sin(2 * np.pi * 14 * t)) / SR
    o = np.zeros(int(.6 * SR)); put(o, (np.sin(ph) + .2 * np.sin(2 * ph)) * np.sin(np.pi * t / d) ** 1.5, 0, .7)
    put(o, norm(bp(noise(d), 2800, 6500) * np.sin(np.pi * t / d) ** 2 * (.55 + .45 * np.sin(2 * np.pi * 31 * t))), 0, .45)
    for at, f in ((.3, 1500), (.38, 2100)): u = t_(.06); put(o, np.sin(2 * np.pi * (f * u + 6000 * u * u)) * np.sin(np.pi * u / .06), at, .6)
    return norm(o)

# ---- the run and the vent ----
def gallop(i, n=5):
    """A wave of many paws; waves overlap and crossfade into one run."""
    r = np.random.default_rng(200 + i); d = .72 if i < n - 1 else .85; o = np.zeros(int(d * SR))
    for k, at in enumerate(np.arange(0, d - .1, .03)):
        put(o, paw(k + i), at + r.uniform(0, .022), r.uniform(.45, 1))
        if k % 4 == 0: put(o, thud(.14, r.uniform(90, 130)), at, 1.0)
    put(o, norm(bp(r.standard_normal(len(o)), 2500, 7000)), 0, .16)
    return norm(o) * env(len(o), .002 if i == 0 else .2, .22)
def ventleap(i):
    """Springy swish, then paws tick on hollow sheet metal."""
    o = np.zeros(int(.7 * SR)); put(o, norm(leap(.22)), 0, .7); f = 1 + .07 * (i % 3)
    put(o, ring(.5, [(245 * f, .7, 11), (590 * f, 1, 13), (1310 * f, .7, 17), (2470 * f, .45, 22), (3900 * f, .3, 28)]), .15, 1.0)
    return tail(norm(o), .22, *((2900, 3700), (4200, 5200), (5800, 7200), (7800, 9500), (11000, 13000))[i], 1.2, 90 + i)

# ---- the lift ----
def slide():
    """Heavy board grinding along a rail, ending in a stop."""
    d = .62; t = t_(d); o = np.zeros(int(.85 * SR)); x = bp(noise(d), 150, 2600) * (.6 + .4 * np.sin(2 * np.pi * 19 * t)) + .25 * np.sin(2 * np.pi * np.cumsum(330 + 90 * t / d) / SR)
    put(o, norm(x) * env(len(t), .04, .08), 0, 1.0)
    for a in np.arange(.04, d, .09): put(o, ring(.07, [(1700, .5, 50), (3400, .3, 65)]), a, .6)
    put(o, thud(.25, 100), d - .02, 1.2); return norm(o)
def hop(i):
    o = np.zeros(int(.55 * SR)); put(o, tiny(180 + 30 * i), 0, 1.0); put(o, ring(.45, [(410 + 40 * i, .8, 12), (1030 + 90 * i, .6, 16), (2250 + 150 * i, .4, 22)]), 0, .8); return tail(norm(o), .2, *((2900, 4000), (1500, 2500), (5700, 7600))[i], 1.7, 100 + i)
def squeak():
    """Comic rubber squeak as a big cat wedges in."""
    o = np.zeros(int(.65 * SR))
    for at, d, a, b in ((0, .26, 750, 1500), (.3, .24, 1500, 1050)):
        t = t_(d); ph = 2 * np.pi * np.cumsum(a + (b - a) * t / d + 70 * np.sin(2 * np.pi * 33 * t)) / SR
        put(o, (np.sin(ph) + .55 * np.sin(2 * ph) + .3 * np.sin(3 * ph)) * np.sin(np.pi * t / d) ** .6, at)
    return norm(o)
def thunk():
    """The lift drops a few centimetres: clunk, then the cable and frame groan."""
    o = np.zeros(int(1.3 * SR)); put(o, thud(.7, 58), 0, 2.0); put(o, ring(1.1, [(92, 1, 4), (187, .9, 5), (345, .7, 7), (760, .45, 10), (1900, .25, 16)]), 0, 1.2)
    d = .8; t = t_(d); ph = 2 * np.pi * np.cumsum(230 - 120 * t / d + 18 * np.sin(2 * np.pi * 9 * t)) / SR
    g = sum(np.sin(ph * h) / h ** .5 for h in (1, 2, 3, 5, 9)) * (.6 + .4 * np.sin(2 * np.pi * 29 * t)); put(o, norm(g) * env(len(t), .08, .3), .12, .7); return norm(o)
def reachfx():
    """Quiet rising swell."""
    d = 1.3; t = t_(d); o = sum(a * np.sin(2 * np.pi * np.cumsum(f * (1 + .5 * t / d)) / SR) for f, a in ((220, 1), (331, .7), (440, .5), (880, .3))) + .25 * norm(bp(noise(d), 1500, 6000))
    return tail(norm(o) * (.3 + .7 * t / d) * env(len(t), .08, .15), 1.0, 3000, 7000, .35, 110)
def heart():
    o = heartbeat(.6); t = t_(.6)
    for dt, a in ((0, 1.0), (.18, .7)):
        q = np.clip(t - dt, 0, None); o += a * .6 * np.sin(2 * np.pi * 118 * q) * np.exp(-q * 22) * (t >= dt)
    return norm(o)
def closing():
    """Lift motor spins up while a warning tone beeps."""
    d = 1.1; t = t_(d); ph = 2 * np.pi * np.cumsum(70 + 160 * np.minimum(1, t / .7)) / SR
    o = norm(sum(np.sin(ph * h) / h ** .8 for h in range(1, 9))) * (.8 + .2 * np.sin(2 * np.pi * 24 * t)) * np.minimum(1, t / .25) * .7
    for a in (.05, .38, .71): u = t_(.18); put(o, (np.sin(2 * np.pi * 1760 * u) + .4 * np.sin(2 * np.pi * 3520 * u)) * env(len(u), .008, .03), a, .7)
    return norm(o) * env(len(t), .02, .15)

# ---- extra cat voices: each mew its own cat ----
def mews(cats):
    for i, (t, (f, kind)) in enumerate(zip(S.cues("mews"), cats)):
        VOICE["extra"] = f; x = cat_voice("extra", kind, seed=9 + i); S.v.add(x, t, -1); S.log.append(("mews", t, x * 10 ** (-1 / 20), "v", False))
        if kind != "trill": S.vx.append({"who": "extra", "t": round(t, 3), "d": round(len(x) / SR, 3)})

# ---- music ----
def until(x, sec): x = x[:int(sec * SR)].copy(); return x * env(len(x), .05, .06)
s = S.s
def span(a, b): return float(s[b] - s[a])
# lines 1-4: driving fast pulse over a low drone
mu(until(pulse_track(span(0, 4), bpm=176), span(0, 4)), 0, 0, -6); mu(until(drone(span(0, 4) + .4, root=46), span(0, 4)), 0, 0, -2)
# line 5: nearly nothing, one thin mystery note
d5 = span(4, 5); t = t_(d5); mu((np.sin(2 * np.pi * 146.8 * t) + .4 * np.sin(2 * np.pi * 220.5 * t)) * env(len(t), .5, .4), 4, 0, -16)
# line 6: light playful pad with soft plucks
mu(warm(span(5, 6) + .2, (261.6, 329.6, 392, 493.9)), 5, -.05, -3)
for i, f in enumerate((523.3, 659.3, 784, 659.3, 880, 784)):
    t = t_(.35); mu(np.sin(2 * np.pi * f * t) * np.exp(-t * 11), 5, .1 + i * span(5, 6) / 6.4, -10)
# line 7: running pulse; line 8: wonder chord; line 9: comic pizzicato
mu(until(pulse_track(span(6, 7), bpm=190, notes=(65.4, 82.4, 98, 82.4)), span(6, 7)), 6, 0, -5)
mu(warm(span(7, 8) + .5, (293.7, 370, 440, 554.4, 740)), 7, -.1, 0)
for i, f in enumerate((196, 293.7, 220, 329.6, 246.9, 370, 196, 293.7, 174.6, 261.6, 146.8, 220)):
    if i * .34 < span(8, 9) - .3: t = t_(.3); mu((np.sin(2 * np.pi * f * t) + .5 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 14), 8, .05 + i * .34, -7)
# lines 10-11: heavy low drone with a heartbeat; line 12: jingle
mu(until(drone(span(9, 11) + .4, root=40), span(9, 11)), 9, 0, 3)
for at in np.arange(float(c("card")) + .75, float(s[11]) - .5, .95): mu(heart(), 10, float(at - s[10]), -5)
mu(jingle(2.4), 11, .05, 1)
S.hush(4, 0, 4, S.d[4], -12)

# ---- effects, on the cues ----
S.cue("hit", tail(bighit(), .6, 2800, 6500, .6), 4)
for j, (f, dt, g) in enumerate(((66, 0, -3), (88, .08, -5), (112, .17, -6))): S.act("shambler", "groan", "horde", g + 6, dt, d=1.3, f=f, seed=20 + j)
STEP = ((3000, 4200), (4400, 5500), (6000, 7500), (7800, 9500), (3300, 4200), (1900, 2700))   # one scrape band per step
S.cue("steps", lambda i: tail(drag(i), .35, *STEP[i], 3.0 if i in (0, 4) else 1.1, 40 + i), 13 if i == 4 else 8 if i == 0 else 4)
S.cue("turn", turnfx(), -1)
S.cue("hold", tail(holdfx(), .7, 2800, 6500, .55), 3)
S.act("woman", "groan", "strain", -3, .05, d=.9, f=215, seed=5)
S.act("shambler", "roar", "strain", -2, .15, d=1.3, f=72, seed=6)
S.cue("push", shove, 6)
S.cue("snap", snapfx(), 5)
S.cue("links", tail(links(), .55, 9000, 13000, 1.0, 61), 5)
S.cue("toss", toss(), 0)
S.cue("pop", tail(smokepop(), .5, 3000, 8000, .6), 5)
S.cue("gas", gas(2.5), -4)
for j, (f, dt, g) in enumerate(((78, 0, -2), (105, .28, -4), (92, .6, -4))): S.act("shambler", "groan", "fumble", g, dt, d=.85, f=f, seed=30 + j)
S.cue("eyes", lambda i: ting(i) * (1, 1.4, 1, 1)[i], 5)
S.cue("lid", lid, -2)
S.cue("stampede", gallop, 2)
mews(((560, "meow"), (840, "ask"), (700, "trill")))
S.cue("leaps", lambda i: ventleap(i) * (1.5 if i == 0 else 1), 5)
S.cue("slide", slide(), 3.5)
S.cue("liftding", bell(1.5, 1900), 0)
S.cue("hops", lambda i: hop(i) * (1.6, 1.3, 1.3)[i], 9)
S.cue("squish", squeak(), -2); S.act("biscuit", "strain", "squish", -3, .12, d=.55)
S.cue("thunk", tail(thunk(), .45, 2500, 5500, .45), 3)
S.act("biscuit", "sigh", "sigh", 0, d=.85)
S.cue("reach", reachfx(), 2)
for i in range(2): S.hush(9, float(c("heart", i) - s[9]), 9, float(c("heart", i) - s[9]) + .45, -12)   # the drone ducks for each beat
def knockbeat(i): o = heart(); t = t_(.6); e = np.exp(-t * 26) + .7 * np.exp(-np.clip(t - .18, 0, None) * 26) * (t >= .18); put(o, norm(bp(noise(.6), 250, 900) * e), 0, .9); put(o, norm(bp(noise(.6), 2900, 5500) * e), 0, .6); return norm(o)
S.cue("heart", knockbeat, 12)
S.cue("closing", closing(), -3)
S.cue("card", boompop(52), 2); S.cue("pops", lambda i: tail(boompop((80, 98)[i])[:int(.4 * SR)] * env(int(.4 * SR), .002, .15), .3, *((2900, 4500), (7800, 11000))[i], .9, 120 + i), 2); S.cue("pill", boompop(68), 2)
S.cue("leap", leap(), -3); S.cue("press", click(), 0); S.cue("ding", bell(1.3, 2100), 1)
S.write()
