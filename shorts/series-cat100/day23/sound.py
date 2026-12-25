"""Day 23 sound."""
import sys
from pathlib import Path
H = Path(__file__).parent; sys.path.insert(0, str(H.parent / "v3d"))
from sound3d import *  # noqa
S = Sound(H); fx, mu, say = S.fx, S.mu, S.say

mu(drone(S.s[9], root=49), 0, 0, -3); S.beat(0, 3, 150); S.beat(5, 8, 132, -5); S.hush(3, 0, 3, .8, -30); S.hush(7, 1.7, 9, 0, -14)
fx(boom(1.8, 60), 0, 0, -1); fx(pop(), 0, .55, -8); 
for k in range(5): fx(creak(.5), 0, .3 + k * .62, -10)
for k in range(5): fx(thud(.5, 95), 1, .15 + k * .5, -4); fx(creak(.4), 1, .2 + k * .5, -9)
fx(riser(.75), 2, 0, -8); fx(crash(1.6), 2, .72, 4); fx(sting(1.8), 2, .74, -1); fx(boom(2, 50), 2, .74, 0); fx(whoosh(.6), 2, .8, -4)
fx(heartbeat(), 3, .0, -1); fx(groan(1.0, 130), 3, .1, -8)
for k in range(8): fx(footstep(.25, .25), 4, .7 + k * .33, -14)
fx(chime(1.4), 4, 2.0, -10); 
fx(leap(), 5, .1, -8); fx(pop(), 5, .75, -8); fx(pop(), 5, 1.17, 0); fx(clang(1.2), 5, 1.2, -8)
for k in range(5): fx(creak(.3), 5, 2.1 + k * .28, -12)
fx(tummy(1.0), 5, 2.3, -12); fx(whoosh(.5), 6, .7, -8); fx(sting(1.0), 6, 1.22, -8); 
for k in range(9): fx(bell(1.1, 2100 + 60 * (k % 2)), 6, 2.2 + k * .2, -5)

for k in range(5): fx(bell(1.1, 2150), 7, .05 + k * .22, -9)
fx(pop(), 7, 1.78, 2); fx(whoosh(.6), 7, 1.8, -4); fx(clang(1.2), 7, 2.45, -5); fx(thud(.6, 70), 7, 2.45, -1)
fx(wind(5.5), 8, 0, -13); fx(heartbeat(), 8, 1.0, -9); fx(heartbeat(), 8, 2.0, -7); mu(warm(3.0, (220, 261.6, 329.6)), 8, .2, -6)
fx(boom(2, 48), 9, 0, -5); mu(drone(2.6, root=44), 9, 0, -4)
mu(jingle(2.4), 10, .1, 2); fx(leap(), 10, .35, -8); fx(click(), 10, .95, 0); fx(bell(1.4, 2100), 10, 1.05, -6); 
# character voices
say('woman', 'hum', 0, .1, -9, f=1); say('biscuit', 'strain', 1, .35, -7); say('biscuit', 'strain', 1, 1.45, -8, seed=2); say('biscuit', 'strain', 1, 2.62, 1, seed=3, d=.55)
say('woman', 'roar', 2, .72, 1, f=165, d=1.3); say('biscuit', 'yowl', 2, 1.15, -3); say('woman', 'groan', 3, .05, 1, f=140, d=.85)
say('sage', 'trill', 4, .6, -5); say('pickles', 'meow', 4, 4.4, -3, d=.45)
say('bean', 'trill', 5, .35, -4); say('biscuit', 'strain', 5, 1.17, -2); say('biscuit', 'sad', 5, 2.86, 2, d=.6)
say('biscuit', 'yowl', 6, 1.32, 0); say('bean', 'yowl', 6, 2.6, -3, d=.5); say('bean', 'yowl', 6, 3.62, 2, d=.6, seed=4)
say('woman', 'scream', 7, .05, 3, d=1.7); say('biscuit', 'sigh', 7, 2.62, 1, d=.7); say('bean', 'trill', 7, 2.85, -2)
say('bean', 'sad', 8, 2.6, -9, d=.5); say('bean', 'meow', 10, 1.2, -2, d=.35)
S.write()
