"""Bina epNN/sound.py: alat bunyi siri (dari ep02/sound.py) + cue episod (epNN/cues.py)."""
import sys
from pathlib import Path
ep = sys.argv[1]
src = Path('ep02/sound.py').read_text()
head = src[:src.index('# ---------- score ----------')]
head = head.replace('"""One Wish — Part 2 sound design.', f'"""One Wish — Part {int(ep)} sound design.')
extra = src[src.index('def buzz('):src.index('# ---------- SFX ----------')]
foot = src[src.index('# ---------- voice + mix ----------'):]
cues = Path(f'ep{ep}/cues.py').read_text()
Path(f'ep{ep}/sound.py').write_text(head + extra + '\n\ndef echo(x, taps=((0.09, .55), (0.19, .4), (0.31, .28), (0.47, .18))):\n    y = np.concatenate([x, np.zeros(int(0.6 * SR))])\n    for d, g in taps:\n        i = int(d * SR); y[i:i + len(x)] += x * g\n    return lowpass_fast(y, 3500)\n\n\ndef vseg(i):\n    """Voice of one script line (for well echoes)."""\n    a, b = int(ST[i] * SR), int((ST[i] + durs[i]) * SR)\n    return VOICE[a:b]\n\n\nvw0 = HERE / "voice_tmp.wav"\nsubprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(HERE / "voice.mp3"), "-ac", "1", "-ar", str(SR), str(vw0)], check=True)\nVOICE, _ = sf.read(vw0)\nvw0.unlink()\n\n' + cues + '\n' + foot)
print('ok', ep)
