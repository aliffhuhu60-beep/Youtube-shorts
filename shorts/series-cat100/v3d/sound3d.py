"""Cat Apocalypse 3D: shared sound bed + mixer. A day's sound.py makes S = Sound(folder) and places events with S.at(line, dt)."""
import json, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf
sys.path.insert(0, str(Path(__file__).parents[3] / "tools"))
from sfx_lib import *  # noqa
from sfx_lib import SR, Mix, lowpass_fast, pulse_track, drone, whoosh
def t_(d): return np.arange(int(d * SR)) / SR
def bp(x, lo, hi): X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (f > lo) * (f < hi); return np.fft.irfft(X, len(x))
R = np.random.default_rng(23)
def crash(d=1.4, lo=180, hi=5200):
    """Wood splintering: many short cracks over a noise burst."""
    t = t_(d); o = bp(R.standard_normal(len(t)), lo, hi) * np.exp(-t * 7) * .8
    for _ in range(22):
        a = int(R.uniform(0, d * .45) * SR); n = int(R.uniform(.01, .05) * SR); o[a:a + n] += bp(R.standard_normal(n), 500, 6000) * np.exp(-np.arange(n) / n * 5) * R.uniform(.5, 1.6)
    return o / np.abs(o).max()
def meow(d=.55, f0=620, up=1.0):
    t = t_(d); k = t / d; f = f0 * (1 + .45 * np.sin(np.pi * k) * up - .15 * k); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * n) / n ** 1.1 for n in range(1, 9)); return bp(x, 500, 1100 + 2600) * np.sin(np.pi * np.clip(k, 0, 1)) ** .6 / 2.2
def purr(d=2.0): t = t_(d); return lowpass_fast(R.standard_normal(len(t)), 420) * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * 25 * t))) * np.sin(np.pi * t / d) ** .5 * 2.2
def hissing(d=.8): t = t_(d); return bp(R.standard_normal(len(t)), 2600, 9000) * np.sin(np.pi * t / d) ** .7 * .6
def static(d=1.5): t = t_(d); return bp(R.standard_normal(len(t)), 700, 5200) * (.5 + .5 * lowpass_fast(R.standard_normal(len(t)), 9) * 8).clip(.1, 1.2) * .35 + .06 * np.sin(2 * np.pi * (900 + 500 * np.sin(2 * np.pi * .8 * t)) * t)
def scream(d=1.5): t = t_(d); f = 780 + 260 * np.exp(-t * 2) + 30 * np.sin(2 * np.pi * 7 * t); ph = 2 * np.pi * np.cumsum(f) / SR; x = sum(np.sin(ph * n + R.uniform(0, 6)) / n for n in range(1, 10)) + .5 * R.standard_normal(len(t)); return bp(x, 600, 4200) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .4 / 2.5
def humming(notes=(392, 440, 392, 330, 349, 392), d=.5): return np.concatenate([np.sin(2 * np.pi * f * t_(d)) * np.sin(np.pi * t_(d) / d) ** 2 for f in notes]) * .4
def flash(): t = t_(1.2); w = np.sin(2 * np.pi * (3000 + 5200 * t) * t) * np.exp(-t * 3) * .16; c = bp(R.standard_normal(len(t)), 900, 9000) * np.exp(-t * 34); return w + c * 1.3
def wind(d): t = t_(d); return bp(R.standard_normal(len(t)), 120, 900) * (.6 + .4 * np.sin(2 * np.pi * .7 * t)) * .5
def warm(d, ch=(261.6, 329.6, 392, 493.9)): t = t_(d); return sum(np.sin(2 * np.pi * f * t) + .4 * np.sin(4 * np.pi * f * t) for f in ch) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** .5 / 7
def thud(d=.6, f=80): t = t_(d); return np.sin(2 * np.pi * f * np.exp(-t * 4) * t) * np.exp(-t * 9) + bp(R.standard_normal(len(t)), 60, 700) * np.exp(-t * 26) * .5
# ---- character voices: harmonic source through moving formants (throat -> open mouth -> closing), so every cat has its own voice ----
CATF = {"m": (420, 1500, 3200), "i": (700, 3300, 4700), "a": (1250, 2300, 4300), "o": (900, 1500, 3900), "u": (560, 1150, 3500)}
MANF = {"m": (260, 1000, 2200), "i": (330, 2300, 3000), "a": (800, 1250, 2700), "o": (520, 880, 2500), "u": (340, 760, 2300)}
def sing(d, f0, vowels, F=CATF, amp=((0, 0), (.12, 1), (.7, .8), (1, 0)), rough=0., am=0., breath=.05, jit=.012, tilt=.75, seed=1):
    """f0 / amp: (position 0..1, value) points; vowels: (position, letter). rough = growl depth, am = its rate in Hz."""
    r = np.random.default_rng(seed); t = t_(d); n = len(t); k = t / d; pt = lambda P: np.interp(k, [p[0] for p in P], [p[1] for p in P])
    w = np.interp(np.linspace(0, 1, n), np.linspace(0, 1, max(4, int(d * 34))), r.standard_normal(max(4, int(d * 34)))); f = pt(f0) * (1 + jit * w); ph = 2 * np.pi * np.cumsum(f) / SR
    fm = [np.interp(k, [v[0] for v in vowels], [F[v[1]][j] for v in vowels]) for j in range(3)]; bw = (130, 190, 320) if F is MANF else (260, 420, 700); gn = (1, .75, .4); x = np.zeros(n)
    for h in range(1, int(min(40, 9000 / min(p[1] for p in f0))) + 1):
        g = sum(a / (1 + ((f * h - q) / b) ** 2) for a, q, b in zip(gn, fm, bw)) + .02; x += np.sin(ph * h + r.uniform(0, 6)) * g * (f * h < 10500) / h ** tilt
    nz = bp(r.standard_normal(n), 700, 7000); x = x / (np.abs(x).max() + 1e-9) + breath * nz
    if rough: x *= 1 - rough * (.5 + .5 * np.sin(2 * np.pi * am * t + 2.2 * w))
    x *= pt(amp); return x / (np.abs(x).max() + 1e-9)
VOICE = {"biscuit": 390, "sage": 540, "pickles": 700, "bean": 930, "extra": 620}
def cat_voice(who, kind="meow", d=None, seed=1):
    f = VOICE[who]; P = lambda *a: [(p, f * v) for p, v in a]
    if kind == "meow": return sing(d or .62, P((0, .82), (.3, 1.25), (.6, 1.1), (1, .72)), [(0, "m"), (.18, "i"), (.5, "a"), (1, "u")], seed=seed)
    if kind == "ask": return sing(d or .45, P((0, .85), (.5, 1.05), (1, 1.5)), [(0, "m"), (.3, "i"), (.8, "a"), (1, "o")], amp=((0, 0), (.15, .8), (.75, 1), (1, 0)), seed=seed)
    if kind == "sad": return sing(d or .85, P((0, 1.1), (.25, 1.18), (1, .6)), [(0, "m"), (.25, "a"), (.7, "o"), (1, "u")], breath=.09, seed=seed)
    if kind == "yowl": return sing(d or .75, P((0, 1.0), (.18, 1.95), (.7, 1.8), (1, 1.05)), [(0, "i"), (.2, "a"), (.8, "a"), (1, "o")], amp=((0, 0), (.05, 1), (.75, .9), (1, 0)), rough=.5, am=58, breath=.12, tilt=.5, seed=seed)
    if kind == "trill": return sing(d or .38, P((0, .8), (.6, 1.1), (1, 1.45)), [(0, "u"), (.6, "o"), (1, "i")], rough=.85, am=27, breath=.03, seed=seed)
    if kind == "growl": return sing(d or 1.1, [(0, f * .24), (.5, f * .3), (1, f * .25)], [(0, "u"), (.5, "a"), (1, "u")], amp=((0, 0), (.2, .8), (.8, 1), (1, 0)), rough=.75, am=31, breath=.16, tilt=.4, seed=seed)
    if kind == "strain": return sing(d or .5, P((0, .7), (.35, .95), (1, .75)), [(0, "u"), (.4, "o"), (1, "m")], rough=.55, am=40, breath=.14, seed=seed)
    if kind == "sigh": return sing(d or .8, P((0, 1.0), (.2, .95), (1, .5)), [(0, "a"), (.5, "o"), (1, "u")], breath=.3, amp=((0, 0), (.08, 1), (.4, .5), (1, 0)), seed=seed)
    if kind == "hiss": h = hissing(d or .8); return h / np.abs(h).max()
    if kind == "purr": p = purr(d or 1.6); return p / np.abs(p).max()
    if kind == "nom":
        n = int((d or 1.1) * SR); o = np.zeros(n); q = sing(.2, P((0, .7), (.4, .95), (1, .6)), [(0, "m"), (.5, "a"), (1, "m")], breath=.2, seed=seed)
        for a in range(0, n - len(q), int(.27 * SR)): o[a:a + len(q)] += q
        return o
    raise ValueError(kind)
def zombie(kind="groan", d=1.4, f=88, seed=1):
    if kind == "groan": return sing(d, [(0, f), (.3, f * 1.25), (.7, f * 1.05), (1, f * .8)], [(0, "u"), (.35, "a"), (.7, "o"), (1, "u")], F=MANF, amp=((0, 0), (.2, .9), (.75, 1), (1, 0)), rough=.7, am=24, breath=.22, jit=.05, tilt=.45, seed=seed)
    if kind == "roar": return sing(d, [(0, f * 1.3), (.15, f * 2.3), (.6, f * 2.0), (1, f)], [(0, "o"), (.15, "a"), (.8, "a"), (1, "o")], F=MANF, amp=((0, 0), (.06, 1), (.7, .9), (1, 0)), rough=.8, am=33, breath=.4, jit=.06, tilt=.3, seed=seed)
    if kind == "scream": return sing(d, [(0, 430), (.1, 880), (.55, 800), (.8, 690), (1, 380)], [(0, "a"), (.7, "a"), (1, "o")], F=MANF, amp=((0, 0), (.04, 1), (.75, .85), (1, 0)), rough=.55, am=71, breath=.3, jit=.03, tilt=.25, seed=seed)
    if kind == "hum": return np.concatenate([sing(.5, [(0, q), (1, q)], [(0, "m"), (1, "m")], F=MANF, amp=((0, 0), (.2, 1), (.8, .8), (1, 0)), breath=.1, seed=seed) for q in (330, 294, 262)])
def audible(x, bed, floor=-7.0):
    """Best band-by-band level of sound x against everything else playing at the same moment (dB). Below floor = masked."""
    n = min(len(x), int(.6 * SR), len(bed)); w = np.hanning(n); X, B = np.abs(np.fft.rfft(x[:n] * w)) ** 2, np.abs(np.fft.rfft(bed[:n] * w)) ** 2; f = np.fft.rfftfreq(n, 1 / SR); b = []
    for lo in (90, 180, 355, 710, 1400, 2800, 5600):
        q = (f >= lo) * (f < lo * 2); b.append(10 * np.log10((X[q].sum() + 1e-9) / (B[q].sum() + 1e-9)) if X[q].sum() > X.sum() * .04 else -99)
    return max(b)
class Sound:
    def __init__(s, here): s.H = Path(here); s.d = [float(x) for x in (s.H / "durations.txt").read_text().split(",")]; s.s = np.concatenate([[0], np.cumsum(s.d)]); s.T = sum(s.d) + .4; s.m = Mix(s.T); s.f = Mix(s.T); s.v = Mix(s.T); s.vx = []; p = s.H / "nominal.txt"; N = [float(x) for x in p.read_text().split(",")] if p.exists() else s.d; s.k = [a / b for a, b in zip(s.d, N)] + [1]; g = s.H / "segs.json"; s.vx = [{"who": {"af_nicole": "woman", "bf_emma": "doc"}.get(q["voice"], "?"), "t": q["t"], "d": q["d"]} for q in (json.loads(g.read_text()) if g.exists() else [])]
    def cues(s, name):
        """Times of a cue declared in shots.js (cues.json, written by studio.py)."""
        if not hasattr(s, "ct"): s.ct = json.loads((s.H / "cues.json").read_text()); s.used = set(); s.log = []
        t = [c["t"] for c in s.ct if c["name"] == name]
        if not t: raise SystemExit(f"sound.py asks for cue '{name}', but shots.js does not declare it. Declared: {sorted({c['name'] for c in s.ct})}")
        s.used.add(name); return t
    def has(s, name):
        """True when this version of the episode has the cue (vote variants can differ)."""
        return any(c["name"] == name for c in json.loads((s.H / "cues.json").read_text()))
    def cue(s, name, x, g=0.0, dt=0.0, soft=False):
        """Put a sound on every moment of a cue. x: a sound, or a function(i) that makes a fresh one each time. soft = background texture, not checked for audibility."""
        for i, t in enumerate(s.cues(name)): y = x(i) if callable(x) else x; s.f.add(y, max(0, t + dt), g); s.log.append((name, max(0, t + dt), y * 10 ** (g / 20), "f", soft))
    def act(s, who, kind, name, g=0.0, dt=0.0, **k):
        """A character voice on every moment of a cue (moves its mouth too)."""
        for i, t in enumerate(s.cues(name)):
            x = zombie(kind, **{"seed": i + 1, **k}) if who.startswith(("woman", "shambler")) else cat_voice(who, kind, **{"seed": i + 1, **k}); s.v.add(x, t + dt, g); s.log.append((name, t + dt, x * 10 ** (g / 20), "v", False))
            if kind not in ("purr", "hum", "growl", "trill"): s.vx.append({"who": who, "t": round(t + dt, 3), "d": round(len(x) / SR, 3)})
    def at(s, i, dt=0.0): return s.s[i] + dt * s.k[i]  # dt in the shot's nominal seconds
    def say(s, who, kind, i, dt=0.0, g=0.0, **k):
        """A character makes a sound; vox.json makes its mouth move with it."""
        x = zombie(kind, **k) if who in ("woman", "shambler") else cat_voice(who, kind, **k); s.v.add(x, s.at(i, dt), g)
        if kind not in ("purr", "hum", "growl", "trill"): s.vx.append({"who": who, "t": round(float(s.at(i, dt)), 3), "d": round(len(x) / SR, 3)})
    def fx(s, x, i, dt=0.0, g=0.0): s.f.add(x, s.at(i, dt), g)
    def mu(s, x, i, dt=0.0, g=0.0): s.m.add(x, s.at(i, dt), g)
    def hush(s, i, a, j, b, db=-30): s.m.buf *= s.m.duck(s.at(i, a), s.at(j, b), depth_db=db, fade=.08)
    def beat(s, i, j, bpm=140, g=-3): s.mu(pulse_track(s.s[j] - s.s[i], bpm=bpm), i, 0, g)
    def write(s):
        v, r = sf.read(s.H / "voice.mp3"); v = v.mean(axis=1) if v.ndim > 1 else v; v = np.interp(np.arange(int(len(v) * SR / r)) / SR, np.arange(len(v)) / r, v); n = int(s.T * SR); V = np.zeros(n); V[:min(n, len(v))] = v[:n]
        M, F = s.m.buf[:n], s.f.buf[:n]; k = int(.15 * SR); e = np.convolve(np.abs(V), np.ones(k) / k, "same"); du = 1 - .6 * np.clip(e / (e.max() + 1e-9) * 4, 0, 1)
        kf = 1 / (np.percentile(np.abs(F), 99.9) + 1e-9); F0 = F * kf; C0 = s.v.buf[:n].copy(); q0 = np.clip(e / (e.max() + 1e-9) * 4, 0, 1); (s.H / "vox.json").write_text(json.dumps(sorted(s.vx, key=lambda q: q["t"]))); MM = M / (np.abs(M).max() + 1e-9) * .2 * du
        if hasattr(s, "ct") and (miss := sorted({c["name"] for c in s.ct} - s.used)): raise SystemExit(f"these actions are on screen but have NO sound: {miss}")
        L = getattr(s, "log", []); up = [0.0] * len(L)
        for turn in range(5):  # measure every synced sound in the finished mix; lift the masked ones a little (at most 8 dB) and measure again
            F, C = np.tanh(F0) * (1 - .35 * q0), np.tanh(C0 * 1.1) * (1 - .3 * q0); tot, rep = V + C * .5 + MM + F * .42, []
            for i, (name, t, y, bus, soft) in enumerate(L):
                a = int(t * SR); y = y[:max(0, n - a)] * 10 ** (up[i] / 20); z = y * (kf * .42 if bus == "f" else .55) * (1 - (.35 if bus == "f" else .3) * q0[a:a + len(y)]); d = float(audible(z, tot[a:a + len(z)] - z)) if len(z) > 400 else -99.
                rep.append({"cue": name, "t": round(t, 2), "db": round(d, 1), "lift": round(up[i], 1), "ok": bool(soft or d > -7)})
                if not soft and -20 < d < -6.5 and up[i] < 8 and turn < 4: g = min(8 - up[i], -5.5 - d); (F0 if bus == "f" else C0)[a:a + len(y)] += y * (10 ** (g / 20) - 1) * (kf if bus == "f" else 1); up[i] += g
            if all(r["ok"] for r in rep): break
        if L: (s.H / "sound_report.json").write_text(json.dumps(rep, indent=0)); w = [f"{r['cue']}@{r['t']}s ({r['db']} dB)" for r in rep if not r["ok"]]; print(f"{len(rep)} synced sounds, {sum(u > 0 for u in up)} lifted, {len(w)} hard to hear" + (": " + ", ".join(w) if w else ""))
        x = np.tanh((V + C * .5 + MM + F * .42) * 1.1) * .9; fo = int(.25 * SR); x[-fo:] *= np.linspace(1, 0, fo)
        sf.write(s.H / "mix.wav", x.astype(np.float32), SR); subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(s.H / "mix.wav"), "-af", "loudnorm=I=-14:TP=-1.5", "-ar", "48000", "-b:a", "192k", str(s.H / "mix.mp3")], check=True); (s.H / "mix.wav").unlink(); print("mix", s.H.name, round(s.T, 2))

# ---------------------------------------------------------------- Day 29+: real recordings and a clean, dry mix
from real3d import rec, layer, loop, cat as real_cat, undead, hum, dog as real_dog, shape, tone  # noqa
class Clean(Sound):
    """Sound() with recorded voices and effects. Differences: act() uses recordings; no saturation on the voice, no added tails or reverb, effects stay below the narrator."""
    def act(s, who, kind, name, g=0.0, dt=0.0, **k):
        for i, t in enumerate(s.cues(name)):
            q = {"seed": i + 1, **k}; x = real_dog(kind, **q) if who == "dog" else undead(kind, **q) if who.startswith(("woman", "shambler", "sh", "guard")) else cat_voice(who, "purr", **q) if kind == "purr" else real_cat(who, kind, **q)
            s.v.add(x, t + dt, g); s.log.append((name, t + dt, x * 10 ** (g / 20), "v", kind in ("purr", "pant")))
            if kind not in ("purr", "growl", "trill", "pant"): s.vx.append({"who": who, "t": round(t + dt, 3), "d": round(len(x) / SR, 3)})
    def bed(s, x, a, b, g=0.0, xf=.3):
        """Background recording from line a to line b (0-based, b not included)."""
        t0, t1 = s.s[a], s.s[b]; s.m.add(loop(x, t1 - t0 + .2, xf), t0, g)
    def write(s, music=-17.0, fx=-7.5, act=-6.0):
        """Levels in dB below the narrator's loudest moments."""
        v, r = sf.read(s.H / "voice.flac"); assert r == SR; n = int(s.T * SR); V = np.zeros(n); V[:min(n, len(v))] = v[:n]; V /= np.percentile(np.abs(V), 99.9); M, F, C = s.m.buf[:n].copy(), s.f.buf[:n].copy(), s.v.buf[:n].copy()
        k = int(.08 * SR); e = np.convolve(np.abs(V), np.hanning(k) / np.hanning(k).sum(), "same"); q = np.clip(e / .22, 0, 1); rel = int(.25 * SR); q = np.convolve(q, np.ones(rel) / rel, "same")
        (s.H / "vox.json").write_text(json.dumps(sorted(s.vx, key=lambda z: z["t"])))
        if (miss := sorted({c["name"] for c in s.ct} - s.used)): raise SystemExit(f"these actions are on screen but have NO sound: {miss}")
        gm, gf, gc = 10 ** (music / 20), 10 ** (fx / 20), 10 ** (act / 20); M = M * gm * (1 - .45 * q); duF, duC = 1 - .42 * q, 1 - .3 * q; up = [0.0] * len(s.log)
        for turn in range(4):  # lift a masked effect by 5 dB at most
            tot, rep = V + M + F * gf * duF + C * gc * duC, []
            for i, (name, t, y, bus, soft) in enumerate(s.log):
                a = int(t * SR); y = y[:max(0, n - a)]; G = gf * duF[a:a + len(y)] if bus == "f" else gc * duC[a:a + len(y)]; z = y * 10 ** (up[i] / 20) * G; d = float(audible(z, tot[a:a + len(z)] - z)) if len(z) > 400 else -99.
                rep.append({"cue": name, "t": round(t, 2), "db": round(d, 1), "lift": round(up[i], 1), "ok": bool(soft or d > -12)})
                if not soft and d < -10 and up[i] < 5 and turn < 3: g = min(5 - up[i], max(1, -8 - d)); (F if bus == "f" else C)[a:a + len(y)] += y * (10 ** ((up[i] + g) / 20) - 10 ** (up[i] / 20)); up[i] += g
            if all(r["ok"] for r in rep): break
        (s.H / "sound_report.json").write_text(json.dumps(rep, indent=0)); w = [f"{r['cue']}@{r['t']}s ({r['db']} dB)" for r in rep if not r["ok"]]; print(f"{len(rep)} synced sounds, {sum(u > 0 for u in up)} lifted, {len(w)} hard to hear" + (": " + ", ".join(w) if w else ""))
        x = V + M + F * gf * duF + C * gc * duC; fo = int(.25 * SR); x[-fo:] *= np.linspace(1, 0, fo); x /= np.abs(x).max() * 1.02; w = s.H / "mix.wav"; sf.write(w, x.astype(np.float32), SR, subtype="FLOAT")
        import re; o = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(w), "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr; I = float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])
        subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(w), "-af", f"volume={-14 - I:.2f}dB,alimiter=limit=0.82:attack=4:release=80:level=0", "-ar", "48000", "-b:a", "320k", str(s.H / "mix.mp3")], check=True); w.unlink(); print("mix", s.H.name, round(s.T, 2), f"(raised {-14 - I:.1f} dB)")
