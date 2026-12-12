"""Bina epNN/scene.html: kepala HTML (gaya Part 2) + common.js + skrip episod (epNN/shots.js)."""
import sys, re
from pathlib import Path
ep, part, endb, endc = sys.argv[1:5]
src = Path('ep02/scene.html').read_text()
head = src[:src.index('<script src="../lib/three.min.js">')]
head = head.replace('ONE WISH · <b>PART 2</b>', f'ONE WISH · <b>PART {part}</b>')
head = head.replace('<div class="b">PART 3</div><div class="c">next: 3 hours left</div>', f'<div class="b">{endb}</div><div class="c">{endc}</div>')
head = head.replace('<div id="nox">✗</div>\n', '')
shots = Path(f'ep{ep}/shots.js').read_text()
html = head + '<script src="../lib/three.min.js"></script>\n<script src="../rig.js"></script>\n<script src="../world.js"></script>\n<script src="../common.js"></script>\n<script>\n' + shots + '\n</script>\n</body></html>\n'
Path(f'ep{ep}/scene.html').write_text(html)
print('ok', ep, 'PART', part, endb in html)
