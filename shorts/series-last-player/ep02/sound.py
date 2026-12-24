"""The Last Player Online — Part 2 "Player Two": score + sound effects (all synthesised)."""
import sys
from pathlib import Path
HERE = Path(__file__).parent
sys.path.insert(0, str(HERE.parent))
from sound_common import *  # noqa: F401,F403

ep = Ep(HERE); S, END, wt = ep.ST, ep.END, ep.wt
mus, fx, cue = Mix(ep.TOTAL), Mix(ep.TOTAL), Cues()

# ---- 0-1  the message ----
fx.add(room(panel(1.2), 2, .4), cue("message panel ON", 0.0), -10)
fx.add(boom(1.4, 70), 0, -9)
m = cue("'message' ping", wt(0, "message"))
fx.add(room(bell(mtof(81), 2) + .7 * bell(mtof(86), 2), 2.4, .5), m, -12)
solo(mus, [69, 74, 78], m + .1, .2, -15)
fx.add(powerdown(.6), cue("flashback 'shut' power-down", wt(1, "shut")), -13)
mus.add(drone(S[4] - S[1] + .4, 61.7), S[1], -15)

# ---- 2-3  the stranger at the door; he is gone ----
b = wt(3, "blinked")
fx.add(room(emptybell(mtof(71), 2.4), 2.8, .6), cue("stranger appears", wt(2, "stranger")), -14)
fx.add(room(bigdoor(.9), 2.4, .5), cue("door creaks", wt(2, "door") - .25), -13)
solo(mus, [71, 74, -1, 73], wt(2, "door") + .15, .16, -17)
fx.add(tick(), cue("blink 1", b), -10)
fx.add(tick(), cue("blink 2", b + .13), -13)
g = cue("DOOR / STRANGER GONE", wt(3, "gone"))
fx.add(whoosh(.4)[::-1], g - .3, -13)
fx.add(room(vanish(.8), 2.2, .5), g, -9)
fx.add(boom(.9, 58), g, -9)

# ---- 4  glowing footprints ----
f0, f1 = wt(4, "footprints"), wt(4, "ones")
for k in range(6):
    x = f0 + k * (f1 + .25 - f0) / 5
    fx.add(room(glowstep(k), 2.0, .4), cue(f"footprint {k + 1} lights", x), -12)

# ---- 5  Lord Grumble remembers ----
mus.add(room(pad([47, 54, 59, 62], S[6] - S[5], 750, .5), 2.4, .4), S[5], -14)
solo(mus, [66, -1, 71, 74, -1, 73, -1, 71], wt(5, "years"), .3, -17, .4)
fx.add(room(sob(.35, 108), 2.6, .5), S[6] - .42, -17)

# ---- 6-8  three of them on the path ----
fx.add(boops("tip"), cue("Tuto tip boops", S[6] - .16), -10)
mystery(mus, cue("mystery walk starts", S[6]), S[9], 3)
for k in range(int((S[8] - S[7]) / .31)):
    fx.add(step(.7), S[7] + k * .31, -14)
for k, x in enumerate((wt(7, "boss"), wt(7, "too"), wt(7, "too") + .5)):
    fx.add(stomp(), cue(f"boss stomp {k + 1}", x), -8)
fx.add(needles(6, .12), cue("knitting needles", wt(8, "knitting")), -10)

# ---- 9-10  the world comes back; theme wakes up ----
c = cue("colour starts returning", wt(9, "coming") - .3)
mus.add(pad([50, 57, 62, 66], c - S[9] + .5, 900, .5), S[9], -13)
for k in range(4):
    fx.add(room(glowstep(k), 2, .4), wt(9, "player") + k * .24, -17)
fx.add(room(bloom(1.3), 2.0, .35), c, -12)
for k, (w, n) in enumerate((("flowers", 74), ("lights", 78), ("colour", 81))):
    x = cue(f"{w.upper()} bloom", wt(10, w))
    fx.add(room(layer(bell(mtof(n), 1.8), .6 * bell(mtof(n + 7), 1.6)), 2, .4), x, -15)
    fx.add(pop(), x, -16)
q = cue("SUDDEN QUIET", wt(11, "quiet"))
theme(mus, S[10], q, 2, {"lead": (wt(10, "colour"), 1e9), "box": (0, 1e9), "harp": (0, 1e9), "pad": (0, 1e9), "bass": (wt(10, "lights"), 1e9), "drums": (wt(10, "colour"), 1e9)}, power=1.3, g=-1.5)
swell(mus, wt(11, "everything"), q, 0, -9)
cut(q, mus, fx, a=.05)
fx.add(room(harp(mtof(81), .3), 2.8, .8), q, -17)                             # just the tail of the last note
air = band(noise(S[17] - q), 160, 420, 1)
fx.add(fade(air, .5, .3), q, -27)

# ---- 12-15  the Sweeper ----
cue("Sweeper's first broom stroke", S[12] + .12)
sweeper(mus, fx, S[12] + .12, wt(13, "just"), 1.2)
fx.add(room(swish(.8, 1.3), 2.4, .5), cue("'broom' stroke", wt(13, "broom")), -5)
mus.add(room(emptybell(mtof(73)), 3, .6), wt(13, "broom") + .25, -11)
fx.add(boops("tip"), cue("Tuto tip boops 2", S[14] - .16), -11)
fx.add(boops("sad"), cue("Tuto 'avoided' nervous boop", S[15] - .22), -13)
sweeper(mus, fx, S[15] - .05, S[16] - .2, 1.28, -3)
mus.add(room(pad([42, 49, 54], S[17] - S[13], 420, 1.0), 2, .3), S[13], -14)

# ---- 16  it sweeps the flowers, the path, then turns ----
for k, w in enumerate((0, 1)):
    x = cue(["flowers swept", "path swept"][k], wt(16, "swept", w))
    fx.add(room(swish(.6, 1.3), 2, .4), x, -4)
    fx.add(tiles(.6, 10, 26), x + .15, -13)
    fx.add(vanish(1.1 - .2 * k), x + .3, -15)
x = cue("Sweeper turns to Kit", wt(16, "turned"))
fx.add(whoosh(.7), x - .1, -13)
me = cue("'me' hit", wt(16, "me"))
fx.add(room(boom(1.4, 54), 2.4, .5), me, -5)
mus.add(room(emptybell(mtof(68)), 3, .6), me, -8)
for k in range(2):
    fx.add(heartbeat(), cue(f"heartbeat {k + 1}", S[17] + .02 + k * .52), -8)
mus.add(riser(wt(17, "jump") - S[17]), S[17], -16)

# ---- 17-19  JUMP; the fall ----
j = cue("JUMP pops up", wt(17, "jump"))
cut(j - .03, mus, a=.02)
fx.add(pop(), j, -7)
fx.add(room(layer(bell(mtof(86), 1.6), chip(mtof(74), .4, .25, 6)), 2, .4), j, -9)
fx.add(boom(.8, 85), j, -7)
L = wt(18, "jumped")
e = (L - S[18]) / 8
for k in range(8):                                                            # one breathless run-up
    mus.add(kick(), S[18] + k * e, -9)
    mus.add(bass(mtof([47, 47, 50, 47, 52, 47, 54, 57][k] - 12), e * .9), S[18] + k * e, -9)
    fx.add(step(), S[18] + k * e + e / 2, -13)
fx.add(boops("hi"), cue("Kit grabs Tuto", wt(18, "grabbed")), -12)
fx.add(boing(.4), cue("leap", L), -9)
fx.add(whoosh(.8), L, -10)
f = cue("FALL begins", wt(18, "map"))
fall = np.sin(sweep(1300, 170, END + 1.0 - f, .75))
fx.add(fade(fall * np.linspace(1, .15, len(fall)), .05, .6), f, -21)
fx.add(wind(END + 1.1 - f, 620), f, -9)
fx.add(room(boom(1.4, 48), 2.6, .6), f, -8)
mus.add(room(pad([50, 57, 62, 66, 69], ep.TOTAL - ENDC - f + .1, 1300, .6), 2.4, .4), f, -11)
solo(mus, [69, 74, 78, 76, 81], cue("'saved my life' motif", wt(19, "saved")), .26, -12)
solo(mus, [81, 78], END + .25, .3, -13)
fx.add(room(glowstep(3, 1.2), 2.4, .6), cue("Player Two's light below", END + .2), -14)

endcard(ep, mus, fx, cue)
v, bed = finish(ep, mus, fx, mus_db=-1.0, fx_db=-2.0, duck_mus=10.0, duck_fx=6.5)
report(cue, v, bed, mus, fx, "ep02")
