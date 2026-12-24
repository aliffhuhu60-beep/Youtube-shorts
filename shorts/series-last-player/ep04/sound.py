"""The Last Player Online — Part 4 "The Thirteenth Sentence": score + sound effects (all synthesised).
Twelve notes climb the D scale when Tuto's sentences are counted and stop on the leading note; the thirteenth
(the D that was missing) is only heard after he has spoken his own sentence."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, END, wt = ep.ST, ep.END, ep.wt
mus, fx, cue = Mix(ep.TOTAL), Mix(ep.TOTAL), Cues()
TWELVE = [66, 67, 69, 71, 73, 74, 76, 78, 79, 81, 83, 85]

# ---- 0  hook ----
fx.add(crush(np.tile(boops("hi"), 2), 7, 4), cue("Tuto glitch", 0.0), -12)
fx.add(boom(1.4, 62), 0, -9)
x = cue("'impossible' hit", wt(0, "impossible"))
fx.add(room(crush(chip(mtof(74), .5, .25, 4) + chip(mtof(79), .5, .25, 4), 9, 4), 2.2, .5), x, -14)
fx.add(room(boom(1.2, 56), 2.2, .4), x, -8)
mus.add(pad([47, 54, 59], S[1] + .3, 700, .4), 0, -14)

# ---- 1  counting the twelve sentences ----
a, b = wt(1, "twelve"), wt(1, "for")
for k, n in enumerate(TWELVE):
    x = a + (b - .05 - a) * k / 11
    fx.add(chip(mtof(n), .13, .25, 12) + .6 * musicbox(mtof(n), .13), x, -11)
    if k in (0, 11):
        cue(f"sentence count {k + 1}/12", x)
mus.add(bass(mtof(38), 1), S[1], -12)
mus.add(bass(mtof(33), 1.4), wt(1, "nine"), -12)
mus.add(pad([57, 61, 64], S[2] - b + .3, 1200, .3), b, -15)

# ---- 2-4  the room of memories: broken theme over the hum ----
cue("memory hum", S[2])
q = (S[5] - S[2]) / 4
for k, ch in enumerate([(50, 57, 62, 66), (43, 55, 59, 62), (45, 57, 61, 64), (47, 59, 62, 66)]):
    mus.add(room(choir(ch, q + .7, a=.4), 2.4, .4), S[2] + k * q, -7)
solo(mus, [69, -1, 74, 78, -1, 76], wt(2, "room"), .2, -15)
x = cue("memory 1: hat", wt(3, "hat"))
fx.add(room(musicbox(mtof(81), 1.2), 2, .4), x, -11)
x = cue("memory 2: win", wt(3, "win"))
for k, n in enumerate((74, 78, 81)):
    fx.add(room(chip(mtof(n), .3, .25, 6), 1.8, .35), x + k * .08, -15)
fx.add(room(firework(1.2, 1.2), 2, .5), x - .2, -20)
x = cue("memory 3: cried", wt(3, "cried"))
swell(mus, x - .3, x, 0, -8)
solo(mus, [74, 73, 71], x, .3, -13)
x = cue("'Somebody SAW' note", wt(4, "saw"))
fx.add(room(layer(emptybell(mtof(74), 2.4) * .6, bell(mtof(81), 2.2)), 2.6, .6), x, -11)

# ---- 5  erased ----
w = cue("WALLS GO WHITE", wt(5, "white"))
cut(w, mus, a=.05)
fx.add(tiles(S[6] - S[5] + .2, 6, 30), cue("tile deletion", S[5]), -12)
fx.add(room(crack(1.2), 2, .4), w, -10)
fr = np.zeros(int(1.6 * SR))
for k, n in enumerate((78, 74, 69, 65, 62)):
    put(fr, chip(mtof(n) * (1 - .012 * k), .3, .25, 4), k * .15)
mus.add(crush(fr, 11, 4), w + .05, -15)
x = cue("Sweeper found us (stroke + bell)", wt(5, "found"))
fx.add(room(swish(.8, 1.4), 2.4, .5), x, -4)
mus.add(room(emptybell(mtof(68)), 3, .6), x + .2, -9)

# ---- 6-9  Kevin holds the door ----
t0, t1 = S[6], S[10]
nb = 6
e = (t1 - t0) / (nb * 8)
for k in range(nb * 8):                                                       # slow, brave drums under a low B minor engine
    t, ch = t0 + k * e, [(47, 54, 59), (43, 50, 59), (50, 57, 62), (45, 52, 61)][k // 8 % 4]
    if k % 8 in (0, 3, 6):
        mus.add(kick(.4), t, -8); mus.add(bass(mtof(ch[0] - 12), e * 2.4), t, -10)
    if k % 8 == 4:
        mus.add(snare(), t, -15)
    if k % 8 == 0:
        mus.add(pad(ch, e * 8.5, 1000, .08), t, -13)
    if t > S[7] and k % 2:
        mus.add(chip(mtof(ch[k % 3] + 12), e * .8, .125, 12), t, -20)
fx.add(stomp(.8), cue("boss stands up", S[6]), -7)
for k, n in enumerate((62, 66, 69, 74)):                                      # his own small brave fanfare
    mus.add(room(chip(mtof(n - 12), .4, .5, 3), 2, .4), wt(6, "built") + k * .22, -15)
cue("boss fanfare", wt(6, "built"))
x = cue("DOOR SLAM (boss holds it)", wt(7, "held"))
fx.add(room(boom(1.2, 60), 2, .5), x, -6)
fx.add(room(plank(120, .4), 2, .4), x, -7)
fx.add(room(creak(.8), 1.6, .3), cue("scarf stretches", wt(7, "scarf") - .05), -14)
for k in range(3):                                                            # pushes against the door
    x = S[8] + .1 + k * .85
    fx.add(room(boom(.8, 52), 2, .5), x, -9)
    fx.add(swish(.5), x - .15, -11)
    cue(f"push against door {k + 1}", x)
fx.add(boops("tip"), cue("Tuto tip boops", S[8] - .16), -10)
fx.add(boops("sad"), cue("Tuto small sad boop", S[10] - .28), -12)

# ---- 10  the broom goes up ----
r, me = wt(10, "raised"), wt(10, "me")
fx.add(room(swish(1.0, 1.3), 2.4, .5), cue("BROOM RAISED", r), -5)
mus.add(room(emptybell(mtof(67)), 3, .6), r + .1, -9)
mus.add(riser(me - S[10]), S[10], -8)
mus.add(pad([42, 49, 54, 60], me - S[10] + .05, 1600, 1.2), S[10], -10)
for k in range(4):
    fx.add(heartbeat(.5), wt(10, "broom") + k * .42, -9)
fl = cue("Tuto flies in front", wt(10, "tuto"))
fx.add(whoosh(.5), wt(10, "flew") - .15, -9)
fx.add(boops("hi"), fl, -12)
c = cue("HELD BREATH (all music stops)", me + .12)
cut(c, mus, fx, a=.03)

# ---- 11-12  the thirteenth sentence: almost nothing ----
hush = np.sin(2 * np.pi * mtof(81) * t_(S[13] - c + .4)) * (.7 + .3 * np.sin(2 * np.pi * .9 * t_(S[13] - c + .4)))
fx.add(fade(hush, 1.0, .5), c, -47)
fx.add(fade(band(noise(S[13] - c + .2), 150, 500, 1), .4, .3), c, -40)
cue("thirteenth sentence begins", S[11] + .06)
fx.add(heartbeat(), cue("one heartbeat", S[12] + .08), -15)

# ---- 13-15  the missing note ----
x = cue("THIRTEENTH NOTE", wt(13, "twelve"))
fx.add(room(layer(musicbox(mtof(86), 2.2), .8 * bell(mtof(74), 2.6)), 2.8, .6), x, -10)
mus.add(room(harp(mtof(62), 2.4) + harp(mtof(69), 2.4), 2.6, .5), x, -13)
st = cue("SWEEPER STOPS", wt(14, "stopped"))
fx.add(room(swish(.35, .7), 2.4, .6), st - .3, -11)
fx.add(room(plank(170, .3), 2.6, .6), st, -11)
mus.add(room(emptybell(mtof(74)), 3, .6), st + .05, -13)
for k, n in enumerate(MOTIF):
    mus.add(room(harp(mtof(n), 2.0), 2.8, .6), wt(15, "player") + k * .3, -13)
cue("Player Two steps between", wt(15, "player"))
mus.add(room(choir((50, 57, 62), S[16] - S[14] + .4, a=1.2), 2.6, .4), S[14] + .2, -10)

# ---- 16-17  Lumenvale ----
lu = cue("REVEAL: LUMENVALE", wt(16, "lumenvale"))
fx.add(room(bloom(1.0), 2.4, .4), cue("reveal light rises", lu - .75), -9)
fx.add(room(boom(1.8, 50), 2.6, .5), lu, -7)
fx.add(room(bell(mtof(86), 2.4) + bell(mtof(81), 2.4), 2.8, .5), lu, -13)
e = .29
t1 = wt(18, "game")
nb = max(1, round((t1 - lu) / (8 * e)))
theme(mus, lu, t1, nb, {"sing": (lu, 1e9), "harp": (0, 1e9), "pad": (0, 1e9), "bass": (S[17], 1e9), "high": (S[17], S[18])}, g=1.5, power=1.4)
for k, ch in enumerate([(50, 57, 62, 66), (43, 55, 59, 62), (45, 57, 61, 64)]):
    L = (t1 - lu) / 3
    mus.add(room(choir(ch, L + .5, a=.4), 2.4, .4), lu + k * L, -9)
for k in range(5):                                                            # friends logging out, far away
    fx.add(room(vanish(1.2 - .08 * k, .4), 2.4, .7), wt(17, "logging") + k * .17, -21)
cue("log-out echoes", wt(17, "logging"))
x = cue("'alone' single note", wt(17, "alone"))
mus.add(room(harp(mtof(78), 2.2), 2.8, .7), x, -13)

# ---- 18  the last player online... was the game ----
gm = cue("GAME hit", t1)
cut(gm, mus, a=.04)
fx.add(room(boom(1.8, 52), 2.6, .5), gm, -5)
mus.add(room(pad([38, 50, 57, 62, 66, 69], ep.TOTAL - ENDC - gm + .1, 1800, .02), 2.4, .5), gm, -8)
mus.add(room(choir((50, 57, 62, 66), ep.TOTAL - ENDC - gm, a=.1), 2.6, .5), gm, -9)
solo(mus, MOTIF, gm + .3, .2, -11)
cue("motif answers", gm + .3)

endcard(ep, mus, fx, cue)
v, bed = finish(ep, mus, fx, mus_db=-1.0, fx_db=-2.0, duck_mus=10.0, duck_fx=6.5)
report(cue, v, bed, mus, fx, "ep04")
