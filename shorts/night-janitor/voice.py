"""Narrator for The Night Janitor (VoxCPM2, Apache-2.0). The voice is designed from a text description, not cloned from any real person.
  python voice.py design <out_dir>                     -> three candidate reference voices
  python voice.py lines  <ref.wav> <out_dir> [ids]     -> lineNN.wav for every row in script.txt, same voice as ref
"""
import sys, pathlib
import soundfile as sf, torch
from voxcpm import VoxCPM
HERE = pathlib.Path(__file__).parent
REF_TEXT = "Every night, something moves the statues. And every night, I put them back."
STYLES = {
    "a": "An old man in his late sixties, deep gravelly voice, tired and calm, dry deadpan humour, slow storyteller, close to the microphone",
    "b": "Elderly British night watchman, low husky voice, weary, gentle, quiet, unhurried",
    "c": "Older American man, low warm raspy baritone, understated, lonely, almost whispering",
}
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False, device="cpu")
sr = m.tts_model.sample_rate
out = pathlib.Path(sys.argv[-1] if sys.argv[1] == "design" else sys.argv[3]); out.mkdir(parents=True, exist_ok=True)
if sys.argv[1] == "design":
    for k, s in STYLES.items():
        torch.manual_seed(7)
        sf.write(out / f"ref_{k}.wav", m.generate(text=f"({s}){REF_TEXT}", cfg_value=2.0, inference_timesteps=10), sr); print(k, flush=True)
else:
    lines = [l.strip() for l in (HERE / "script.txt").read_text().splitlines() if l.strip()]
    ids = [int(i) for i in sys.argv[4].split(",")] if len(sys.argv) > 4 else range(len(lines))
    for i in ids:
        torch.manual_seed(100 + i)
        w = m.generate(text=lines[i], prompt_wav_path=sys.argv[2], prompt_text=REF_TEXT, reference_wav_path=sys.argv[2], cfg_value=2.0, inference_timesteps=12)
        sf.write(out / f"line{i:02}.wav", w, sr); print(i, len(w) / sr, flush=True)
