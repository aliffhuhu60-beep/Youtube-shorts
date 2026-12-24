"""The Lift That Judges You — the signature "Mm-HM" (100% synthesised closed-mouth hum: glottal pulses -> nasal formants).

Three voices of the same gesture (low "Mm", a puff of breath, high "HM"):
  A "Tembaga"  brass lift: hum + soft brass bell
  B "Makcik"   nosy-neighbour hum: most human, easiest to imitate
  C "Enjin"    deep old machine: motor growl under the hum
mmhm(version, mood) -> mono float array at SR.   python3 mmhm.py  writes demo_mmhm.mp3
"""
import sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
from sfx_lib import SR, lowpass_fast  # noqa: E402

rng = np.random.default_rng(11)
VER = {"A": dict(f=233, up=1.5, form=1.0, bell=.30, buzz=0.0, breath=.05),
       "B": dict(f=208, up=1.6, form=.92, bell=0.0, buzz=0.0, breath=.10),
       "C": dict(f=117, up=1.5, form=.80, bell=.10, buzz=.35, breath=.05)}
# mood: pitch multiplier, seconds of Mm / puff / HM, extra vibrato, end glide of the HM, level
MOOD = {"std": (1.0, .24, .07, .42, 0, .86, 1.0), "amused": (1.14, .20, .06, .40, .006, .90, 1.0), "flat": (.86, .26, .08, .40, 0, .80, 1.0),
        "long": (.94, .86, .07, .50, .012, .74, 1.0), "baby": (1.85, .20, .07, .34, .01, .92, .9), "soft": (1.0, .95, 0, 0, .006, .84, .7),
        "dark": (.62, .30, .10, .75, .004, .80, 1.0)}


def hum(f, form=1.0):
    """Nasal murmur: harmonics of f shaped by nasal formants (strong ~280 Hz, dip ~800, weak 1.1k / 2.3k)."""
    ph = 2 * np.pi * np.cumsum(f) / SR
    out = np.zeros(len(f))
    for h in range(1, 26):
        fh = f * h
        a = sum(g / (1 + ((fh - c * form) / b) ** 2) for c, b, g in [(280, 110, 1.0), (1080, 160, .13), (2300, 260, .06)])
        a = a * (1 - .8 / (1 + ((fh - 800 * form) / 120) ** 2)) / h ** .35 * (fh < 7000)
        out += a * np.sin(ph * h + h * .7)
    return out


def _seg(d, f0, f1, vib=0, att=.03, rel=.05, arch=0.0):
    n = int(d * SR); x = np.linspace(0, 1, n); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** x * (1 + arch * np.sin(np.pi * np.clip(x * 1.6, 0, 1))) * (1 + vib * np.sin(2 * np.pi * 5.6 * t))
    e = np.minimum(1, t / att) * np.minimum(1, (d - t) / rel)
    return f, np.clip(e, 0, 1) ** 1.2


def bell(f, d=1.0):
    t = np.arange(int(d * SR)) / SR
    return sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t * k) for r, a, k in [(1, 1, 5), (2.76, .4, 7), (5.4, .15, 11)])


def mmhm(version="A", mood="std"):
    v = VER[version]; p, d1, gap, d2, vib, end, lvl = MOOD[mood] if isinstance(mood, str) else mood; f = v["f"] * p
    if mood == "baby" and version == "C": f *= 1.5
    form = v["form"] * (1.35 if mood == "baby" else .85 if mood == "dark" else 1)
    out = np.zeros(int((d1 + gap + max(d2, .01) + 1.3) * SR)); at = 0
    fr, e = _seg(d1, f * 1.03, f * (.84 if mood == "soft" else .95), vib, rel=.35 if mood == "soft" else .04, arch=.06 if mood == "soft" else 0)
    x = hum(fr, form) * e * .8; out[:len(x)] += x; at = len(x)
    if d2:
        n = int((gap + .05) * SR); w = lowpass_fast(rng.standard_normal(n), 1500) * np.sin(np.pi * np.linspace(0, 1, n)) * v["breath"] * 2.2
        out[at:at + n] += w; at += int(gap * SR)
        fr, e = _seg(d2, f * v["up"], f * v["up"] * end, vib, att=.035, rel=.16, arch=.07)
        x = hum(fr, form) * e; out[at:at + len(x)] += x
        if v["bell"]: b = bell(f * v["up"] * 4, 1.2); out[at:at + len(b)] += b[:len(out) - at] * v["bell"] * .35
    if v["buzz"]:
        t = np.arange(len(out)) / SR; env = lowpass_fast(np.abs(out), 14); env = np.clip(env / (env.max() + 1e-9), 0, 1)
        out += np.tanh(3 * np.sin(2 * np.pi * 58 * t) + np.sin(2 * np.pi * 117 * t)) * env * v["buzz"] * np.abs(out).max()
    if mood == "dark":  # concrete stairwell echo
        for k, (dl, g) in enumerate([(.13, .5), (.27, .36), (.44, .24), (.70, .14)]):
            i = int(dl * SR); out[i:] += lowpass_fast(out[:-i], 1600) * g
    return out / np.abs(out).max() * lvl


if __name__ == "__main__":  # python3 mmhm.py out.wav  -> A, B, C one after another (each: std x2, amused, flat, long, baby, soft, dark)
    import soundfile as sf
    parts = []
    for ver in "ABC":
        for m in ["std", "std", "amused", "flat", "long", "baby", "soft", "dark"]:
            parts += [mmhm(ver, m) * .8, np.zeros(int(.1 * SR))]
        parts.append(np.zeros(SR))
    sf.write(sys.argv[1], np.concatenate(parts), SR)
