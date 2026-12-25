"""Day 24 sound."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Sound(H); fx, mu, say = S.fx, S.mu, S.say

mu(drone(S.s[11], root=46), 0, 0, -3); S.beat(0, 1, 168, -1); S.beat(3, 5, 156, -1); S.beat(8, 10, 100, -9); S.hush(1, 0, 3, .42, -16); S.hush(4, .1, 4, .85, -20); S.hush(10, 2.4, 11, 0, -26)
fx(boom(1.8, 60), 0, 0, -1); fx(pop(), 0, .55, -8)
for k in range(13): fx(footstep(.2, .3), 0, .1 + k * .21, -11)
for k in range(5): fx(bell(.5, 2100), 0, .2 + k * .5, -16)
fx(creak(.9), 1, .1, -6); fx(static(3.9), 1, .9, -7); fx(static(1.9), 2, 0, -9); fx(click(), 2, .1, -4); fx(boom(1.2, 55), 2, .45, -5)
fx(riser(.5), 3, 0, -8)
for k in range(7): fx(crash(1.0), 3, .45 + k * .07, 2 - k)
fx(sting(2), 3, .47, -1); fx(boom(2, 48), 3, .46, 0); 
for k in range(3): fx(groan(1.6, 85 + 14 * k), 3, .8 + k * .5, -8)
fx(heartbeat(), 4, .1, 0); fx(groan(1.4, 95), 4, .1, -10); fx(creak(.5), 5, 1.0, -6); fx(click(.2), 5, 1.4, 4); fx(thud(.4, 140), 5, 1.41, -2)
fx(crash(1.2), 5, 2.18, 0); fx(boom(1.8, 50), 5, 2.18, 0); fx(whoosh(1.2, up=False), 5, 2.95, 0); 
fx(wind(4.0), 6, 0, -2); fx(chime(1.5), 6, .3, -9); fx(whoosh(.6), 6, 1.0, -9)
for k in range(3): fx(thud(.4, 120), 7, .28 + k * .2, -3)
fx(whoosh(.3), 7, 1.0, -5); fx(clang(1.8), 7, 1.37, 3); fx(boom(1.2, 60), 7, 1.37, -3); fx(clang(1), 7, 1.75, -9); fx(tummy(1.0), 7, 2.2, -10)
for k in range(8): fx(footstep(.3, .25), 8, .2 + k * .42, -14)
fx(chime(1.4), 8, 1.9, -12)
for a in (0, .72, 1.42): fx(whoosh(.2), 9, a, -6); fx(click(.15), 9, a + .13, 0); fx(thud(.3, 150), 9, a + .13, -6)
fx(sting(1.2), 9, 2.45, -10); fx(heartbeat(), 9, 3.1, -5)
for k in range(5): fx(pop(.12), 10, .3 + k * .47, -15)
fx(heartbeat(), 10, 2.6, -1); fx(sting(1.8), 10, 3.0, -1); fx(groan(1.4, 62), 10, 3.0, -9); fx(heartbeat(), 10, 3.6, 0)
fx(boom(1.6, 48), 11, 0, -3); mu(drone(2, root=41), 11, 0, -2)
mu(jingle(2.4), 12, .1, 2); fx(leap(), 12, .35, -8); fx(click(), 12, .95, 0); fx(bell(1.4, 2100), 12, 1.05, -6); 
# character voices
say('bean', 'ask', 0, 2.35, -5); say('biscuit', 'strain', 0, 1.2, -9); say('pickles', 'ask', 1, 3.2, -2); say('bean', 'ask', 2, 1.3, -3, seed=3)
say('shambler', 'roar', 3, .48, 0, f=88, d=1.3); say('shambler', 'roar', 3, .8, -3, f=112, d=1.4, seed=5); say('biscuit', 'yowl', 3, .62, -2); say('bean', 'yowl', 3, 1.95, 1, d=.5)
say('shambler', 'groan', 4, .02, 1, f=78, d=1.2); say('shambler', 'groan', 4, .3, -2, f=101, d=1.1, seed=7); say('sage', 'hiss', 4, .15, 1, d=.75)
say('shambler', 'groan', 5, .5, -7, f=92, d=1.5, seed=3); say('bean', 'trill', 5, 1.5, -2); say('biscuit', 'yowl', 5, 2.9, 1, d=.9); say('bean', 'yowl', 5, 3.05, 0, d=.8, seed=6); say('pickles', 'yowl', 5, 3.2, -2, d=.6)
say('sage', 'meow', 6, 3.2, -5); say('sage', 'trill', 7, .75, -4); say('biscuit', 'strain', 7, 1.4, 1); say('biscuit', 'sad', 7, 2.65, 3, d=.55)
say('pickles', 'ask', 8, 3.1, -4); say('bean', 'sad', 9, 3.4, -6); say('biscuit', 'strain', 10, 3.2, -7); say('bean', 'sad', 10, 3.85, 0, d=.55); say('bean', 'meow', 12, 1.2, -2, d=.35)
S.write()
