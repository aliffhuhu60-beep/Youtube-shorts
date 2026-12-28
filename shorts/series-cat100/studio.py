#!/usr/bin/env python3
"""Cat Apocalypse studio: one command for voice, sound, preview, render, repair and checks. It re-renders only the frames whose picture changed.

  studio.py build 26 [--variant A]     voice -> captions -> sound -> render what changed -> final.mp4 -> checks
  studio.py grid 26 [--at 1.5,4]       one labelled still per shot (or the times given) -> qa/grid.jpg
  studio.py draft 26                   half-size 12 fps preview with sound, in a few minutes -> draft.mp4
  studio.py status 26                  how many frames are out of date, by shot, without rendering
  studio.py where 26 12.4              which line, shot part, frame and caption is on screen at that second
  studio.py strip 26 11.8-12.6         every frame of a moment side by side, to look for a glitch -> qa/strip.jpg
  studio.py fix 26 11.8-12.6           force those seconds (or "f283-300", or "line5") to render again, then rebuild the video
  studio.py voice|sound|check 26       a single stage
  studio.py clean --keep 14            delete cached frames not used for N days

How it saves time: for every frame the browser first computes a fingerprint of what is visible (about 10 ms), then only new fingerprints are drawn
(1-2 s each). The 3D picture and the caption/HUD layer are cached separately, so a caption fix costs about 0.1 s a frame. The video is encoded in
pieces, one per script line, and only pieces with changed frames are encoded again. Frames always come out identical to a full render."""
import argparse, hashlib, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent; ROOT = HERE.parents[1]; V3 = HERE / "v3d"; CACHE = ROOT / ".cache/cat100"; PY = ROOT / ".venv/bin/python"; FPS = 24
VOICE = ["--voice", "am_fenrir", "--lang", "en-us", "--speed", "1.08", "--snap", "24"]
sha = lambda s: hashlib.sha1(s if isinstance(s, bytes) else s.encode()).hexdigest()[:20]
def run(*c, **k): return subprocess.run([str(x) for x in c], check=True, **k)
def ep(day): d = HERE / f"day{int(day):02d}"; assert d.exists(), f"{d} does not exist"; return d
def setup():
    """Fresh container: Python packages and voice model."""
    if not PY.exists(): run(sys.executable, "-m", "venv", ROOT / ".venv"); run(PY, "-m", "pip", "install", "-q", "kokoro-onnx", "soundfile", "numpy", "pillow", "faster-whisper")
    (ROOT / "models").mkdir(exist_ok=True)
    for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
        if not (ROOT / "models" / f).exists(): run("curl", "-fsSL", "-o", ROOT / "models" / f, f"https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/{f}")
def data(E):
    r = lambda n: (E / n).read_text().strip(); j = lambda n: json.loads(r(n)); L = lambda n: [float(x) for x in r(n).split(",")]
    d = {"durations": L("durations.txt"), "caps": j("caps.json")}
    if (E / "nominal.txt").exists(): d["nominal"] = L("nominal.txt")
    if (E / "vox.json").exists(): d["vox"] = j("vox.json")
    if (E / "variant.txt").exists(): d["variant"] = r("variant.txt")
    return d
def worker(job, tag):
    f = CACHE / f"job-{os.getpid()}-{tag}.json"; f.parent.mkdir(parents=True, exist_ok=True); f.write_text(json.dumps(job)); return subprocess.Popen(["node", str(V3 / "worker.js"), str(f)], stdout=subprocess.PIPE, text=True), f
def ask(E, mode, n=0, fps=FPS, q=1):
    p, f = worker({"html": str(E / "scene.html"), "data": data(E), "mode": mode, "n": n, "fps": fps, "q": q}, mode); o = p.communicate()[0]; f.unlink()
    if p.returncode: sys.exit(f"{E.name}: the scene has an error (see above)")
    return json.loads(o.strip().splitlines()[-1])
def scan(E, fps=FPS, q=1):
    D = data(E)["durations"]; n = round(sum(D) * fps); t = time.time(); r = ask(E, "scan", n, fps, q); salt = sha((V3 / "engine.js").read_bytes() + (V3 / "lib/three.min.js").read_bytes() + f"|{q}".encode())
    r["scene"] = [sha(salt + a) for a, _ in r["fp"]]; r["key"] = [sha(salt + a + "|" + b) for a, b in r["fp"]]; r["n"] = n; print(f"scanned {n} frames in {time.time() - t:.0f}s"); (E / "cues.json").write_text(json.dumps(r["cues"])); return r
P = lambda kind, k: CACHE / kind / k[:2] / (k + ".jpg")
def line_of(r, f, fps=FPS): t = f / fps + 1e-6; return max(i for i, s in enumerate(r["shots"]) if s["t"] <= t)
def draw(E, r, frames, fps=FPS, q=1, workers=2, force=False):
    """Draw the frames that are not in the cache. Returns how many were needed."""
    seen, todo = set(), []
    for f in frames:
        k = r["key"][f]
        if k in seen or (P("frame", k).exists() and not force): continue
        seen.add(k); s = P("scene", r["scene"][f]) if q == 1 else None; o = P("frame", k)
        for x in (s, o): x and x.parent.mkdir(parents=True, exist_ok=True)
        todo.append({"f": f, "scene": str(s) if s else None, "out": str(o), "force": force})
    if not todo: print("every frame is already up to date"); return 0
    w = min(workers, len(todo)); full = [j for j in todo if force or not j["scene"] or not Path(j["scene"]).exists()]; print(f"drawing {len(todo)} of {len(frames)} frames ({len(todo) - len(full)} only need captions) with {w} worker(s)", flush=True); t = time.time(); ps = []
    for i in range(w): ps.append(worker({"html": str(E / "scene.html"), "data": data(E), "mode": "draw", "fps": fps, "q": q, "todo": [j for x, j in enumerate(todo) if (x // (1 if len(todo) < 24 else 12)) % w == i]}, f"draw{i}"))
    lk = [x for p, _ in ps for x in [p]]; import threading
    def pump(i, p):
        for l in p.stdout:
            m = re.match(r"done (\d+)/(\d+)", l)
            if m and (int(m[1]) % 60 == 0 or m[1] == m[2]): print(f"  worker {i + 1}: {l.strip()}", flush=True)
    th = [threading.Thread(target=pump, args=(i, p)) for i, (p, _) in enumerate(ps)]; [x.start() for x in th]; [x.join() for x in th]; bad = [p.wait() for p, _ in ps]; [f.unlink() for _, f in ps]
    if any(bad): sys.exit("a worker stopped with an error; run the same command again and it continues where it stopped")
    print(f"drawn in {time.time() - t:.0f}s ({(time.time() - t) / len(todo):.2f}s a frame)"); return len(todo)
def encode(E, r, out, fps=FPS, crf="20", force=()):
    """One cached segment per script line, joined without re-encoding."""
    seg, n, new = CACHE / "seg", r["n"], 0; seg.mkdir(parents=True, exist_ok=True); cut = [round(s["t"] * fps) for s in r["shots"]] + [n]; L = []
    for a, b in zip(cut, cut[1:]):
        k = sha(f"v1|{fps}|{crf}|" + "".join(r["key"][a:b])); o = seg / (k + ".mp4"); L.append(o)
        if o.exists() and not set(force) & set(range(a, b)): os.utime(o); continue
        new += 1; tmp = CACHE / f"seg-{os.getpid()}"; shutil.rmtree(tmp, ignore_errors=True); tmp.mkdir()
        for i in range(a, b): os.symlink(P("frame", r["key"][i]), tmp / f"{i - a:05d}.jpg")
        run("ffmpeg", "-y", "-v", "error", "-framerate", fps, "-i", tmp / "%05d.jpg", "-c:v", "libx264", "-preset", "veryfast", "-crf", crf, "-maxrate", "18M", "-bufsize", "30M", "-pix_fmt", "yuv420p", "-video_track_timescale", "24000", "-r", fps, str(o) + ".tmp.mp4"); os.replace(str(o) + ".tmp.mp4", o); shutil.rmtree(tmp)
    lst = CACHE / f"list-{os.getpid()}.txt"; lst.write_text("".join(f"file '{o}'\n" for o in L)); run("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", lst, "-i", E / "mix.mp3", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", f"{n / fps:.4f}", "-movflags", "+faststart", out); lst.unlink(); print(f"{out.name}: {len(L)} segments, {new} encoded again, {out.stat().st_size / 1e6:.1f} MB")
def voice(E, var=""):
    have = {m[1] for m in re.finditer(r"^\[([A-Z])\] ", (E / "script.txt").read_text(), re.M)}
    if have and not var: var = (E / "variant.txt").read_text().strip() if (E / "variant.txt").exists() else sorted(have)[0]
    run(PY, V3 / "voice3d.py", E / "script.txt", "--out", E, "--models", ROOT / "models", *VOICE, *(["--variant", var] if have else [])); run(PY, V3 / "align.py", E)
def sound(E): (E / "cues.json").write_text(json.dumps(ask(E, "cues")["cues"])); run(PY, E / "sound.py")
def stills(E, r, times, name="grid.jpg", cols=6, w=270, fps=FPS, labels=None):
    from_ = [min(r["n"] - 1, round(t * fps)) for t in times]; draw(E, r, from_, fps); (E / "qa").mkdir(exist_ok=True)
    code = "import sys,json;from PIL import Image,ImageDraw,ImageFont\nJ=json.load(sys.stdin);w=J['w'];h=w*16//9;c=J['c'];n=len(J['f']);W=Image.new('RGB',(c*w,-(-n//c)*(h+24)),'#111');d=ImageDraw.Draw(W);F=ImageFont.load_default(15)\nfor i,(f,l) in enumerate(zip(J['f'],J['l'])):\n x,y=i%c*w,i//c*(h+24);W.paste(Image.open(f).resize((w,h),Image.LANCZOS),(x,y+24));d.text((x+5,y+4),l,fill='#ffd23f',font=F)\nW.save(J['o'],quality=88)"
    o = E / "qa" / name; run(PY, "-c", code, input=json.dumps({"w": w, "c": cols, "o": str(o), "f": [str(P("frame", r["key"][f])) for f in from_], "l": labels or [f"L{line_of(r, f) + 1} {f / fps:.2f}s f{f}" for f in from_]}), text=True); print(o); return o
def span(r, s):
    if m := re.fullmatch(r"line(\d+)", s): q = r["shots"][int(m[1]) - 1]; return range(round(q["t"] * FPS), round((q["t"] + q["d"]) * FPS))
    if m := re.fullmatch(r"f(\d+)(?:-(\d+))?", s): return range(int(m[1]), int(m[2] or m[1]) + 1)
    a, _, b = s.partition("-"); return range(round(float(a) * FPS), min(r["n"], round(float(b or a) * FPS) + 1))
def check(E, asr=True):
    """Technical checks of final.mp4, the sound-sync report, and a listen-back of every spoken line."""
    out = []; f = E / "final.mp4"; pr = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f, capture_output=True, text=True).stdout); v = next(s for s in pr["streams"] if s["codec_type"] == "video"); a = next(s for s in pr["streams"] if s["codec_type"] == "audio"); want = sum(data(E)["durations"])
    out += [("1080x1920, 24 fps", (v["width"], v["height"], v["r_frame_rate"]) == (1080, 1920, "24/1")), (f"length {float(v['duration']):.2f}s, sound {float(a['duration']):.2f}s", abs(float(v["duration"]) - want) < .1 and abs(float(a["duration"]) - want) < .2), ("35-50 s", 35 <= want <= 50)]
    e = run("ffmpeg", "-hide_banner", "-i", f, "-vf", "blackdetect=d=0.12:pix_th=0.06,freezedetect=n=0.0004:d=0.5", "-af", "ebur128,silencedetect=n=-45dB:d=0.7", "-f", "null", "-", capture_output=True, text=True).stderr; lu = re.findall(r"I:\s+(-?[\d.]+) LUFS", e)
    out += [("no black gaps " + " ".join(re.findall(r"black_start:\S+", e)), "black_start" not in e), ("no frozen picture " + " ".join(re.findall(r"freeze_start: \S+", e)), "freeze_start" not in e), ("no dead silence " + " ".join(re.findall(r"silence_start: \S+", e)), "silence_start" not in e), (f"loudness {lu[-1] if lu else '?'} LUFS", bool(lu) and -16 < float(lu[-1]) < -12.5)]
    if (E / "sound_report.json").exists(): R = json.loads((E / "sound_report.json").read_text()); w = [f"{q['cue']}@{q['t']}s" for q in R if not q["ok"]]; out.append((f"{len(R)} on-screen actions have a synced sound; hard to hear: {', '.join(w) or 'none'}", not w))
    if asr:
        o = run(PY, V3 / "listen.py", E, capture_output=True, text=True).stdout.strip().splitlines(); out.append(("speech recognised as written " + " / ".join(o[:-1]), o[-1] == "ok"))
    for n, k in out: print(("OK    " if k else "CHECK ") + n.strip())
    return all(k for _, k in out)
def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); p.add_argument("cmd"); p.add_argument("day", nargs="?"); p.add_argument("what", nargs="?"); p.add_argument("--variant", default=""); p.add_argument("--at"); p.add_argument("--workers", type=int, default=max(2, min(6, os.cpu_count() or 2))); p.add_argument("--keep", type=int, default=14); p.add_argument("--out"); p.add_argument("--no-asr", action="store_true"); a = p.parse_args(); t0 = time.time()
    if a.cmd == "clean":
        k = 0
        for f in CACHE.rglob("*"):
            if f.is_file() and f.suffix in (".jpg", ".mp4") and time.time() - max(f.stat().st_atime, f.stat().st_mtime) > a.keep * 86400: k += f.stat().st_size; f.unlink()
        return print(f"freed {k / 1e9:.1f} GB")
    setup(); E = ep(a.day)
    if a.cmd in ("voice", "build") or (a.variant and a.cmd not in ("status", "where")): voice(E, a.variant)
    if a.cmd == "voice": return
    if a.cmd in ("sound", "build", "draft"): sound(E)
    if a.cmd == "sound": return
    if a.cmd == "check": sys.exit(0 if check(E, not a.no_asr) else 1)
    if a.cmd == "draft": r = scan(E, 12, .5); draw(E, r, range(r["n"]), 12, .5, a.workers); return encode(E, r, E / "draft.mp4", 12, "24")
    r = scan(E)
    if a.cmd == "status":
        for i, s in enumerate(r["shots"]): fr = range(round(s["t"] * FPS), round((s["t"] + s["d"]) * FPS)); m = [f for f in fr if not P("frame", r["key"][f]).exists()]; print(f"line {i + 1:2d}  {s['t']:6.2f}-{s['t'] + s['d']:6.2f}s  {len(m):4d}/{len(fr)} to draw, {sum(P('scene', r['scene'][f]).exists() for f in m)} of them captions only")
        return
    if a.cmd == "where":
        t = float(a.what); i = line_of(r, round(t * FPS)); s = r["shots"][i]; q = next((j for j, x in enumerate(s["parts"]) if t < x["b"]), len(s["parts"]) - 1); c = next((" ".join(w[0] for w in c["w"]) for c in data(E)["caps"] if c["a"] <= t < c["z"]), "-"); near = [f"{x['name']}@{x['t']}" for x in r["cues"] if abs(x["t"] - t) < .6]
        return print(f"frame {round(t * FPS)}: script line {i + 1}, shots[{i}] part {q + 1}/{len(s['parts'])} (set {s['parts'][q]['set']}, lt {t - s['parts'][q]['a']:.2f}s), caption: {c}, sounds near: {near}")
    if a.cmd == "grid":
        T = [float(x) for x in a.at.split(",")] if a.at else [x["a"] + (x["b"] - x["a"]) * k for s in r["shots"] for x in s["parts"] for k in ([.3, .85] if x["b"] - x["a"] > 1.1 else [.6])]; return stills(E, r, T)
    if a.cmd == "strip": f = list(span(r, a.what)); return stills(E, r, [x / FPS for x in f], "strip.jpg", 8)
    forced = ()
    if a.cmd == "fix": forced = span(r, a.what); draw(E, r, forced, workers=a.workers, force=True)
    if a.cmd not in ("build", "render", "fix"): sys.exit(f"unknown command {a.cmd}\n{__doc__}")
    draw(E, r, range(r["n"]), workers=a.workers); (E / "qa").mkdir(exist_ok=True); out = Path(a.out) if a.out else E / "final.mp4"; encode(E, r, out, force=forced); (E / "beats.json").write_text(json.dumps([{"line": i + 1, "t": round(s["t"], 2)} for i, s in enumerate(r["shots"])]))
    if not a.out: check(E, not a.no_asr)
    print(f"total {time.time() - t0:.0f}s")
if __name__ == "__main__": main()
