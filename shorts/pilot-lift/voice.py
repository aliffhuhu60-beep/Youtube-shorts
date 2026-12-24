"""Narration for The Lift That Judges You (Kokoro bf_lily, pitch x1.18). Writes voice.mp3 + timeline.json (lines, word onsets)."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np, soundfile as sf, librosa
from kokoro_onnx import Kokoro
H = Path(__file__).parent; M = Path(sys.argv[1] if len(sys.argv) > 1 else H.parents[1] / "models")
K = Kokoro(str(M / "kokoro-v1.0.onnx"), str(M / "voices-v1.0.bin")); SR = 24000; P = 1.18
t, parts, lines = 0.0, [], []
for l in (H / "script.txt").read_text().splitlines():
    l = l.strip()
    if not l: continue
    m = re.match(r"\{([^}]*)\}\s*", l); tg = dict(k.split("=") for k in m[1].split()) if m else {}; l = l[m.end():] if m else l
    s, _, c = l.partition("||"); s, c = s.strip(), c.strip()
    if s.startswith("[pause"): x = np.zeros(int(float(s[7:-1]) * SR), np.float32); g = 0; kind = "beat"
    else:
        a, sr = K.create(s.replace("*", ""), voice="bf_lily", speed=float(tg.get("s", 1)), lang="en-gb")
        a = librosa.effects.trim(a, top_db=38)[0]; x = librosa.resample(a, orig_sr=int(SR * P), target_sr=SR).astype(np.float32); g = float(tg.get("gap", .12)); kind = "voice"
    x = np.concatenate([x, np.zeros(int(g * SR), np.float32)]); d = len(x) / SR
    lines.append(dict(t=t, d=d, gap=g, kind=kind, text=(c or s) if kind == "beat" else s)); t += d; parts.append(x)
y = np.concatenate(parts); raw = H / "voice_raw.wav"; sf.write(raw, y, SR)
from faster_whisper import WhisperModel
W = WhisperModel("small.en", compute_type="int8")
for L in lines:
    if L["kind"] != "voice": continue
    ws = [w for w in L["text"].split()]; seg = librosa.resample(np.pad(y[int(L["t"] * SR):int((L["t"] + L["d"]) * SR)], 2400), orig_sr=SR, target_sr=16000)
    got = [w for s in W.transcribe(seg, word_timestamps=True, beam_size=1)[0] for w in s.words]
    L["heard"] = "".join(w.word for w in got).strip()
    if len(got) == len(ws): on = [max(0, w.start - .1) for w in got]
    else:
        k = [len(w) + 2 for w in ws]; on = [(L["d"] - L["gap"]) * sum(k[:i]) / sum(k) for i in range(len(ws))]; L["approx"] = True
    L["words"] = [dict(w=w.replace("*", ""), hi="*" in w, t=round(L["t"] + o, 3)) for w, o in zip(ws, on)]
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", raw, "-af", "highpass=f=90,equalizer=f=250:t=q:w=1:g=-2,equalizer=f=3500:t=q:w=1:g=2.5,acompressor=threshold=-22dB:ratio=3:attack=5:release=90:makeup=3,loudnorm=I=-15:TP=-1.5", "-ar", "48000", "-b:a", "192k", H / "voice.mp3"], check=True); raw.unlink()
json.dump(dict(total=t, lines=lines), open(H / "timeline.json", "w"), indent=1)
print("total", round(t, 2)); [print(i, round(L["t"], 2), "~" if L.get("approx") else " ", L["text"], "|", L.get("heard", "")) for i, L in enumerate(lines)]
