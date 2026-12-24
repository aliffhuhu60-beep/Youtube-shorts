"""The Last Player Online — Part 3 "The Unfinished Map": score + sound effects (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, END, wt = ep.ST, ep.END, ep.wt
mus, fx, cue = Mix(ep.TOTAL), Mix(ep.TOTAL), Cues()

# ---- 0  still falling, then the landing ----
hit = cue("LANDING thump", wt(0, "landed"))
fx.add(fade(np.sin(sweep(1500, 240, hit)) * np.linspace(.4, 1, int(hit * SR)), .01, .02), cue("falling whistle", 0), -17)
fx.add(wind(hit + .1, 700), 0, -9)
fx.add(room(stomp(.8), 1.4, .3), hit, -2)
fx.add(boing(.3), cue("bounce", hit + .2), -10)
fx.add(plank(260), hit + .42, -8)
fx.add(boops("sad"), cue("Tuto lands (dizzy boop)", hit + .5), -13)

# ---- 1-6  toy-box waltz, alone and full of holes ----
w0 = cue("toy-box waltz starts (music box only)", S[1])
bar = 1.32                                                                     # one waltz bar
gus = wt(11, "gus", 1)
n1 = int(round((S[8] - w0) / bar))
waltz(mus, w0, S[8], n1, {"box": 0, "harp": wt(3, "horse")}, holes=(4, 9, 15, 20, 26, 33, 38), g=-1)
fx.add(room(pad([38, 45], S[5] - S[1], 500, .8), 2, .3), S[1], -15)
for k, w in enumerate(("trees", "leaves", "sky", "colour")):
    x = cue(f"placeholder pop '{w}'", wt(2, w))
    fx.add(plank([330, 250, 390, 230][k]), x, -10)
    fx.add(pop(), x, -17)

# two-legged horse: clop-clop ... (missing hooves) ... clop-clop
x, k = cue("horse clops start (two legs)", S[3] + .05), 0
while x < S[5] - .25:
    fx.add(clop(True), x, -5)
    fx.add(clop(False), x + .15, -6)
    x, k = x + (.56 if k % 3 else .68), k + 1
cue("horse clops end", x)
fx.add(plank(200, .3), cue("horse wobble", wt(3, "legs") + .1), -13)
fx.add(boing(.3), wt(3, "legs") + .22, -17)
fx.add(room(bell(mtof(86), 1.0) + .7 * bell(mtof(81), 1.0), 1.4, .3), cue("horse proud 'ta-da'", wt(4, "actually")), -13)

swell(mus, wt(5, "with") - .3, wt(5, "with"), 0, -10)
f = cue("'no faces' hollow hit", wt(5, "faces"))
fx.add(room(boom(1.0, 60) * .8, 2.4, .5), f, -9)
fx.add(room(emptybell(mtof(66), 2.2), 2.6, .6), f, -15)
fx.add(boops("tip"), cue("Tuto tip boops", S[6] - .16), -10)
cut(S[8] - .1, mus, a=.2)

# ---- 8-9  "Name... goes... here." ----
for k, (w, n) in enumerate((("name", 69), ("goes", 74), ("here", 73))):
    x = cue(f"placeholder blip '{w}'", wt(8, w) - .05)
    fx.add(chip(mtof(n - 12), .1, .5, 12), x, -13)
    mus.add(room(musicbox(mtof(n), 1.8), 2.8, .6), x + .3, -14)
mus.add(room(pad([47, 54, 62], S[10] - S[8], 650, .7), 2.4, .3), S[8] + .1, -15)
solo(mus, [66, 71, 69], wt(9, "saddest"), .34, -16)

# ---- 10-11  the name is given, the face appears ----
fx.add(harp(mtof(74), 1.2), cue("name given", wt(10, "gave")), -13)
nm = cue("GUS (name lands, glow line starts)", wt(10, "gus"))
fx.add(bell(mtof(78), 1.4), nm, -11)
fx.add(room(scan(S[11] - nm - .02, 1), 1.8, .35), nm, -9)
cue("face appears (ding)", S[11] - .02)
mus.add(pad([50, 57, 62, 66], gus - nm + .4, 1500, .4), nm, -13)
g = cue("'Gus!' joy hit", gus)
fx.add(room(chime(1.4), 1.6, .4), g, -10)
fx.add(pop(), g, -9)
fx.add(cheer(.7), g + .1, -22)

# ---- 12-15  villagers finished one by one; every ding adds an instrument to the waltz ----
nb = 7
wz = cue("waltz returns, gains instruments", g + .05)
d0, d1 = S[12] + .1, wt(13, "also")
dings = [d0 + k * (d1 - d0) / 4 for k in range(5)]
waltz(mus, wz, wt(16, "door"), nb, {"box": 0, "bass": wz, "oom": dings[0] + .35, "harp": dings[1] + .35, "sing": dings[2] + .35, "drums": dings[3] + .35, "pad": dings[4]}, g=1)
for k, x in enumerate(dings):
    fx.add(scan(.35, k), x, -11)
    cue(f"villager {k + 2} finished (ding)", x + .35)
fx.add(clop(True), wt(12, "did") + .02, -10); fx.add(clop(False), wt(12, "did") + .16, -10)
fx.add(stomp(.6), cue("boss leans in", S[13]), -11)
kv = cue("KEVIN (name lands)", wt(14, "kevin"))
fx.add(room(bell(mtof(74), 1.6) + bell(mtof(81), 1.6), 2, .4), kv, -11)
fx.add(stomp(.7), kv, -9)
lv = cue("boss 'love' warm chord", wt(15, "love"))
fx.add(room(bloom(.8, 62), 1.8, .3), lv + .3, -16)

# ---- 16  the door ----
d = cue("lone door / waltz stops", wt(16, "door"))
cut(d, mus, a=.05)
fx.add(room(musicbox(mtof(81), .4), 2.8, .8), d, -15)
mus.add(room(pad([45, 52, 57], S[17] - d + .5, 600, .5), 2.4, .4), d, -12)
x = cue("'my name' plate glows", wt(16, "name"))
fx.add(room(glowstep(3, 1.4), 2.4, .5), x, -11)
fx.add(room(bigdoor(1.1), 2.2, .5), cue("door opens", S[17] - .5), -10)

# ---- 17-19  memory room: a hum made of the theme ----
h0 = cue("memory hum begins", S[17] - .1)
H = [(50, 57, 62, 66), (47, 59, 62, 66), (43, 55, 59, 62), (45, 57, 61, 64)]
q = (S[19] - h0) / 4
for k, ch in enumerate(H):
    mus.add(room(choir(ch, q + .8, a=.5), 2.6, .45), h0 + k * q, -5)
for k in range(9):                                                            # pictures light up one after another
    x = wt(17, "nine") + k * .19
    fx.add(room(musicbox(mtof([81, 86, 78, 83, 90, 81, 88, 86, 93][k]), 1.2), 2.2, .5), x, -17)
cue("screenshots light up (first)", wt(17, "nine")); cue("screenshots light up (last)", wt(17, "nine") + 8 * .19)
cue("'All of me' chime", wt(17, "me."))
fx.add(room(bell(mtof(74), 2), 2.4, .5), wt(17, "me."), -13)
solo(mus, THEME[:16], wt(18, "watching"), .16, -14)
x = cue("'first day' chord", wt(18, "first"))
mus.add(room(harp(mtof(62), 2) + harp(mtof(69), 2) + harp(mtof(78), 2), 2.4, .5), x, -14)

fx.add(room(fade(np.sin(sweep(900, 260, .5)), .02, .1), 2, .4), wt(19, "fell"), -24)
mus.add(room(choir((47, 54, 59, 62), ep.TOTAL - ENDC - S[19], a=.5), 2.6, .5), S[19], -7)
z = cue("'WAITING' hit", wt(19, "waiting"))
fx.add(room(boom(1.5, 54), 2.6, .5), z, -6)
solo(mus, [69, 74, 78], cue("Player Two answers (motif)", END + .1), .25, -12)
fx.add(room(emptybell(mtof(74), 2), 2.6, .5), END + .35, -20)

endcard(ep, mus, fx, cue)
v, bed = finish(ep, mus, fx, mus_db=-1.0, fx_db=-2.0, duck_mus=10.0, duck_fx=6.5)
report(cue, v, bed, mus, fx, "ep03")
