"""Narration: Chatterbox TTS (MIT licence), whole passages acted in one breath, then cut into script lines.
python voice.py takes <dir>          (venv with chatterbox-tts)  generate every take of every passage
python voice.py cut <dir> <lines>    (python with faster-whisper) cut the chosen takes (PICK) into line00..17.wav, then run align.py <lines>
voice_ref.wav is an invented voice designed from a text description with VoxCPM2 (Apache-2.0); it is not a recording or clone of a real person."""
import sys, pathlib, re
H = pathlib.Path(__file__).parent; mode, D = sys.argv[1], pathlib.Path(sys.argv[2])
# first line, last line, text (punctuation is acting direction)
P = [(0, 2, "Every night... something moves the statues. And every night, I put them back. I've mopped these floors as long as I can remember."),
     (3, 5, "Visitors never say a word to me. They just take my picture. Nice people."),
     (6, 9, "I never get hungry. Good for overtime! My hands are always cold. Drafty building."),
     (10, 12, "And one plinth is... empty. Stolen. Before my time. Tonight, I'm catching whatever does this."),
     (13, 14, "They didn't hurt me. They just... put me back."),
     (15, 17, "Visitors came by this morning. They took my picture. Nice people.")]
TAKES = {"A": (.65, .4, 1), "C": (.6, .4, 11), "D": (.7, .35, 23), "E": (.55, .45, 37), "F": (.65, .4, 51)}   # exaggeration, cfg, seed
PICK = {0: "C", 3: "A", 6: "E", 10: "E", 13: "D", 15: "D"}   # clean words, widest natural pitch movement, closest to the reference voice
if mode == "takes":
    import torch, soundfile as sf
    from chatterbox.tts import ChatterboxTTS
    m = ChatterboxTTS.from_pretrained("cpu"); D.mkdir(parents=True, exist_ok=True)
    for tag, (ex, cfg, seed) in TAKES.items():
        for a, b, t in P:
            torch.manual_seed(seed + a); w = m.generate(t, audio_prompt_path=str(H / "voice_ref.wav"), exaggeration=ex, cfg_weight=cfg, temperature=.8); sf.write(D / f"ch{tag}_{a:02}.wav", w.squeeze().numpy(), m.sr)
else:
    import numpy as np, librosa, soundfile as sf
    from faster_whisper import WhisperModel
    out = pathlib.Path(sys.argv[3]); out.mkdir(parents=True, exist_ok=True); m = WhisperModel("small", compute_type="int8", cpu_threads=3)
    L = [l.strip() for l in (H / "script.txt").read_text().splitlines() if l.strip()]
    for a, b, t in P:
        y, sr = librosa.load(D / f"ch{PICK[a]}_{a:02}.wav", sr=None); z = librosa.resample(y, orig_sr=sr, target_sr=16000)
        seg, _ = m.transcribe(z, language="en", word_timestamps=True, initial_prompt=t); w = [q for s in seg for q in s.words]; n = [len(l.split()) for l in L[a:b + 1]]; assert len(w) == sum(n), [q.word for q in w]
        r = librosa.feature.rms(y=z, frame_length=640, hop_length=160)[0]; cut = [0.]
        for k in np.cumsum(n)[:-1]:                                  # quietest moment around each sentence break
            i, j = int((w[k - 1].end - .12) * 100), int((w[k].start + .12) * 100); i = max(i, int(cut[-1] * 100)); q = r[i:max(j, i + 6)]; cut.append((i + float(np.mean(np.where(q <= q.min() * 1.25)[0]))) / 100)
        cut.append(len(y) / sr)
        for i, l in enumerate(L[a:b + 1]):
            s = y[int(cut[i] * sr):int(cut[i + 1] * sr)].copy(); f = int(.008 * sr); s[:f] *= np.linspace(0, 1, f); s[-f:] *= np.linspace(1, 0, f); sf.write(out / f"line{a + i:02}.wav", s, sr); print(a + i, round(cut[i], 2), round(cut[i + 1], 2), l)
