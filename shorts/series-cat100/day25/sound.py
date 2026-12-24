"""Day 25 sound."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Sound(H); fx, mu = S.fx, S.mu

mu(drone(S.s[8], root=46), 0, 0, -3); S.hush(0, 1.2, 2, .1, -14); S.beat(2, 3, 150, -2); S.hush(3, 0, 3, .85, -24)
fx(boom(1.8, 60), 0, 0, -1); fx(pop(), 0, .55, -8); fx(heartbeat(), 0, 1.4, -4); fx(heartbeat(), 0, 2.3, -2); fx(creak(.8), 1, .2, -10); fx(bell(.8, 2100), 1, .5, -14)
fx(flash(), 2, .1, 4); fx(sting(2.2), 2, .32, 0); fx(boom(2, 48), 2, .32, 0); fx(meow(.5, 780, 1.6), 2, .7, -8)
br = lambda: bp(R.standard_normal(int(.8 * SR)), 300, 1500) * np.sin(np.pi * t_(.8) / .8) ** 2
fx(br(), 3, .05, 0); fx(br(), 2, 2.4, -6); fx(whoosh(.4), 4, .3, -10); fx(thud(.7, 70), 4, .76, 2); fx(clang(1.6), 4, .8, 0); fx(hissing(1.2), 4, 1.4, -1); fx(groan(1.0, 210), 4, 1.5, -13)
fx(creak(.7), 5, .4, -12); fx(thud(.5, 80), 5, .95, -7); fx(br(), 5, 1.5, -8); mu(warm(6.2), 5, 1.3, -1); mu(warm(1.7, (293.7, 370, 440, 554)), 6, 0, -1); fx(chime(1.6), 5, 1.65, -9); fx(chime(1.6), 5, 3.9, -11); fx(purr(1.7), 6, .1, -1); fx(chime(1.4), 6, .5, -9)
for k in range(5): fx(footstep(.3, .5), 7, k * .24, -10)
fx(creak(.8), 7, .7, -4); fx(clang(1.4), 7, 1.5, -8); fx(creak(1.1), 7, 1.6, -3); fx(riser(.8), 7, 1.95, -10)
mu(warm(4.6, (261.6, 329.6, 392, 523.3)), 8, 0, 4)
for k, (a, f) in enumerate([(.1, 700), (.45, 560), (.8, 840), (1.2, 620), (1.7, 760), (3.95, 900)]): fx(meow(.4, f, 1), 8, a, -7)
fx(jingle(1.8), 8, 0, -8); fx(purr(2.4), 8, 2.0, -5)
for k in range(7): fx(bp(R.standard_normal(int(.09 * SR)), 400, 2600) * np.hanning(int(.09 * SR)), 8, 2.3 + k * .22, -7)
fx(purr(.5), 9, 0, -6); mu(drone(8.6, root=43), 9, .5, 1); fx(sting(1.4), 9, .95, -7)
for k in range(9): fx(tick(), 9, 1.0 + k * .43, 0)
fx(boom(1.8, 46), 9, 2.4, -3); fx(whoosh(.5), 10, .5, -7); fx(creak(.4), 10, .6, -10); fx(sting(2), 10, 1.5, -1); fx(boom(2, 45), 10, 1.5, -1); fx(heartbeat(), 10, 2.1, -1); fx(heartbeat(), 10, 2.9, 0)
fx(boom(1.6, 50), 11, 0, -4); fx(pop(), 11, .15, -5); fx(pop(), 11, .4, -5); mu(drone(2.8, root=49), 11, 0, 0)
mu(jingle(2.4), 12, .1, 2); fx(leap(), 12, .35, -8); fx(click(), 12, .95, 0); fx(meow(.35, 900), 12, 1.2, -8); fx(bell(1.4, 2100), 12, 1.05, -6); S.write()
