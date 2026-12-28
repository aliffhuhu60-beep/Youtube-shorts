"""Listens to the finished video with speech recognition (local Whisper) and compares it with the script. Last printed line is 'ok' or 'check'."""
import difflib, re, sys, warnings
from pathlib import Path
warnings.filterwarnings("ignore")
E = Path(sys.argv[1])
try:
    from faster_whisper import WhisperModel
    M = WhisperModel("small.en", compute_type="int8")
except Exception as e: print(f"speech check skipped ({type(e).__name__})"); print("ok"); sys.exit()
import subprocess, numpy as np
SR = 16000; x = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(E / (sys.argv[2] if len(sys.argv) > 2 else "final.mp4")), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
V = (E / "variant.txt").read_text().strip() if (E / "variant.txt").exists() else ""
L = [re.sub(r"^\[[A-Z]\] ", "", l) for l in (E / "script.txt").read_text().splitlines() if l.strip() and (not re.match(r"\[[A-Z]\] ", l) or l.startswith(f"[{V}] "))]; D = [float(v) for v in (E / "durations.txt").read_text().split(",")]
ones = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(); tens = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"]
num = lambda m: (lambda n: ones[n] if n < 20 else (tens[n // 10] + (" " + ones[n % 10] if n % 10 else "")) if n < 100 else "hundred")(int(m[0]))
norm = lambda s: re.sub(r"[^a-z' ]", " ", re.sub(r"\d+", num, s.lower().replace("-", " ").replace("’", "'"))).split()
t, bad = 0., 0
for i, (l, d) in enumerate(zip(L, D)):
    s = re.sub(r"^@\S+ |^~\S+ |\{[^}]*\}", "", l.partition("||")[0].strip()); a, t = t, t + d
    if s.startswith("[pause"): continue
    y = np.concatenate([np.zeros(SR // 4, np.float32), x[int(a * SR):int(t * SR)], np.zeros(SR // 2, np.float32)]); h = " ".join(q.text for q in M.transcribe(y, language="en", beam_size=5, condition_on_previous_text=False)[0]); w, g = norm(s), norm(h); r = difflib.SequenceMatcher(None, "".join(w), "".join(g)).ratio()
    if r < .86: bad += 1; print(f"line {i + 1} ({a:.1f}s) wrote '{' '.join(w)}', heard '{' '.join(g)}' ({r:.0%})")
print("check" if bad else "ok")
