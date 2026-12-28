# Cat Apocalypse studio (mulai Day 26)

Satu arahan untuk semua: `python3 shorts/series-cat100/studio.py <arahan> NN`. Bekas baharu: arahan pertama memasang suara dan alat sendiri.

| Arahan | Guna |
|---|---|
| `build 26 [--variant A]` | suara → sari kata → bunyi → render frame yang berubah → `final.mp4` → semakan |
| `grid 26 [--at 1.5,4]` | satu gambar berlabel setiap shot (`qa/grid.jpg`) |
| `draft 26` | pratonton separuh saiz, 12 fps, dengan bunyi |
| `status 26` | berapa frame perlu dilukis semula, ikut baris, tanpa render |
| `where 26 12.4` | saat 12.4 = baris skrip, shot, frame, sari kata dan bunyi yang mana |
| `strip 26 11.8-12.6` | setiap frame dalam tempoh itu, sebelah-menyebelah |
| `fix 26 11.8-12.6` | paksa frame itu sahaja dilukis semula (juga `f283-300`, `line5`), kemudian video dibina semula |
| `check 26` | format, panjang, frame hitam/beku, kelantangan, bunyi setiap aksi, sebutan |
| `clean --keep 14` | buang cache lama |

**Cara membaiki:** ubah `shots.js`, `script.txt` atau `sound.py`, kemudian `build` semula. Alat mengira cap jari gambar bagi setiap frame dan melukis yang berubah sahaja. Lapisan 3D dan sari kata disimpan berasingan (`.cache/cat100/`), jadi pembetulan sari kata tidak melukis semula 3D. Bunyi sahaja berubah = tiada frame dilukis.

## Menulis shot
- `shots.js`: satu entri setiap baris skrip; `parts` untuk potongan. `until` boleh jadi perkataan: `until: 'AND'` atau `['DOOR', .3]`.
- `T('LOCKED', .1)` = saat perkataan itu disebut + 0.1 s (jam `lt` shot semasa); `T('RUN', 0, 1)` = sebutan kedua. Ikat setiap aksi pada perkataan, bukan saat teka.
- `cues: { clunk: ['LOCKED', .12], step: [[.2], [.5]] }` untuk **setiap aksi yang patut berbunyi**. Boleh juga fungsi: `cues: () => VAR === 'A' ? {...} : {...}`.
- Tetapkan semua keadaan set pada setiap frame. Set baharu: `vault` (pintu besi, rantai; `upd: () => ({ door: { open, fall, jolt, wheel, bolt }, dim, hall, alarm })`), `lift` (`{ slide, sink, lamp, key }`).
- Pembantu kongsi dalam `ep3d.js`: `FAM`, `XT`/`inBeds` (kucing tempat perlindungan), `guard` (lelaki dijangkiti; jejari hijau), `eyeTint`, `prop`, `noteProp`, `Chain3`, `Smoke3`.

## Bunyi (Sound)
- `sound.py`: `S.cue('clunk', clang(1.2), -2)` meletakkan bunyi pada setiap masa cue; `S.act('biscuit', 'yowl', 'bonk', -1)` = suara watak pada cue (mulut turut bergerak); `S.has('bonk')` untuk versi undian; `soft=True` = bunyi latar.
- Muzik: `S.mu(...)`, `S.beat(...)`, `S.hush(...)`. Audio gagal dibina jika ada aksi tanpa bunyi, dan bunyi yang ditenggelami disenaraikan.
- Sebutan: `check` mendengar video siap (Whisper tempatan) dan membandingkan dengan skrip.

## Versi undian
Baris `[A] …`, `[B] …`, `[N] …` (N = tiada undi) dalam `script.txt` ialah versi bagi baris yang sama, sama panjang. `--variant` memilihnya; hanya frame baris itu berubah. `chips: { A, B, N }` = lencana.

## Pasukan (`.claude/agents/`)
`cat-ketua` (Opus 5.6: cerita, koreografi, kelulusan) → `cat-animator`, `cat-sound`, `cat-qa` (Sonnet 5.6), `cat-render` (Haiku). Satu render pada satu masa.
