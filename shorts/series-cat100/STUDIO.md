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

## Bunyi sebenar (mulai Day 29)
- `S = Clean(H)` (v3d/sound3d.py) menggantikan `Sound(H)`. `rec('chain-1', semiton, d=saat, lo=, hi=)` = satu rakaman dari `tools/sfx_cc0`; `layer((bunyi, saat, dB), ...)` = beberapa sekali; `S.bed(...)` = latar; `hum()` = senandung wanita.
- `S.act('bean', 'meow|ask|sad|yowl|trill|growl|hiss|purr', cue)`, `S.act('dog', 'bark|woof|growl|pant|whine', cue)`, `S.act('shambler', 'groan|roar|strain|far', cue)`.
- Jangan tambah gema, `tail()` atau `ring()`. Jika bunyi tenggelam, pilih rakaman dengan frekuensi lain dahulu sebelum menaikkan dB.

## Terowong dan watak baharu
`deep(s, {bulb, key, hemi, nb, door})` = cahaya terowong (panggil dalam act); `lampAt(s, id, x,y,z, warna, kuasa)`; `D3` = Moss; `torn` = lelaki dengan lengan koyak; kucing `arch: 0..1` = melengkung, `arm: [kiri, kanan]` = angkat kaki depan. `scene.html` mesti memuat `dog3d.js` (salin dari day31).

## Pasukan (`.claude/agents/`)
`cat-ketua` (Opus 5.6: cerita, koreografi, kelulusan) → `cat-animator`, `cat-sound`, `cat-qa` (Sonnet 5.6), `cat-render` (Haiku). Satu render pada satu masa.
