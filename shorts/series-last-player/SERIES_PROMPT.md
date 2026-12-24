# The Last Player Online — arahan siri

> Dipilih Aliff 24 Dis 2026 (idea 2), dengan arahan: cerita lebih luas, tempat lebih banyak, jalan cerita dan karakter lebih menarik.
> Gaya 3D blok dan suara pencerita (am_puck ×1.30) diteruskan dari siri lepas; set, watak, palet, muzik dan HUD adalah milik siri ini sahaja.
> Semua reka bentuk ASLI. Jangan tiru atau sebut mana-mana game sebenar (blok, logo, watak, UI, bunyi).

## Premis
Lumenvale, sebuah game dalam talian, ditutup selepas 9 tahun. Kit terperangkap di dalam ketika dunia dipadam jubin demi jubin. Kemudian muncul mesej: **PLAYERS ONLINE: 2**.
Emosi utama: sayu + pengembaraan, dengan lawak hangat dari Tuto.

## Watak
| Watak | Siapa | Rupa |
|---|---|---|
| **Kit** (13) | Pencerita. Setia, degil, menyorok sedih dengan lawak | hoodie kuning mustard, headset biru kehijauan bercahaya, rambut hitam beralun, beg kecil, but |
| **Tuto** | Robot tutorial. Hanya tahu 12 ayat, tetapi memilih ayat yang tepat | robot kecil terapung, badan bulat krim/oren, skrin muka gelap dengan mata cahaya, antena mentol, dua tangan sarung terapung |
| **Lord Grumble** | Boss terakhir. Besar, menakutkan, sebenarnya kesunyian | raksasa 3× Kit, bongkah batu ungu gelap, tanduk melengkung, mahkota senget, jubah koyak, mata emas, mengait skarf |
| **The Sweeper** | Program pemadam. Bukan jahat, cuma menjalankan tugas | tinggi kurus, putih kosong tanpa muka, kot panjang, penyapu lebar yang memadam lantai (hanya bayang di Part 1) |
| **Pemain lain** | Rakan-rakan Kit pada malam terakhir | avatar blok pelbagai warna, topi/aksesori pelik, tag nama |
| **Player 2** | Misteri. Sebenarnya **Lumenvale itu sendiri**: game yang belajar menjadi pemain kerana takut ditinggalkan | didedahkan perlahan-lahan |

## Arka (5 bahagian)
1. **Midnight Shutdown** — malam terakhir, Kit tertinggal, lari ke istana, "Players online: 2".
2. **Player Two** — jejak Player 2: tapak kaki, pintu dibuka, mesej "hi". The Sweeper muncul.
3. **The Unfinished Map** — kawasan yang tidak pernah siap: dunia wireframe, NPC tanpa muka, idea yang dibuang.
4. **The Thirteenth Sentence** — Tuto menyebut ayat ke-13 ciptaannya sendiri. Player 2 mendedahkan diri: ia ialah Lumenvale.
5. **Log Out** — Kit boleh pulang, tetapi hanya satu fail muat dibawa. Penamat.

## Palet
Lumenvale hidup: malam nila + teal, tanglung emas, kristal magenta. Pemadaman: putih kosong dengan tepi jubin sian. Istana: ungu gelap + bara emas. Hutan tanpa warna: kelabu.

## Format
YouTube Shorts 9:16, bawah 60 s, Bahasa Inggeris. Hook 1 s, SUBSCRIBE hanya di hujung, baris akhir menggemakan baris pertama. "Not made for kids".

## Suara
kit `am_puck` ×1.30 · tuto `af_bella` ×1.26 (robot) · boss `am_onyx` ×0.80 (dewan) · crowd 5 suara berlapis. Muzik: tema asli D major, motif A-D-F#-E-A.

## Produksi (dari folder siri; kontrak teknikal dalam CONTRACT.md)
```
python3 voice.py epNN                 # voice.mp3, durations.txt, lines.json
# words.json = masa sebenar setiap perkataan (Ep.wt dalam sound_common.py) untuk sari kata
source /tmp/env.sh; node render.js epNN qa      # satu bingkai setiap baris
node render.js epNN frames 30 0 800 & node render.js epNN frames 30 800 N
python3 epNN/sound.py                 # mix.mp3
```
Pelajaran Part 1: rakan yang sudah hilang tidak boleh muncul semula (guna `from`); guna `aper` kecil untuk langit; `VOID` untuk babak putih.

## Nota produksi Part 2–5 (25 Dis 2026)
- `common.js` = pembantu set dan watak; `epNN/shots.js` = arahan syot; `upload_meta.json` = tajuk, penerangan dan `publishAt`.
- Upload sentiasa **Private + publishAt**. Jangan terbitkan terus.
- Dalam bilik memori, kamera mesti kekal pada |z| < 8.5; lebih dari itu ia berada di belakang dinding.
- Watak utama mesti kelihatan pada bingkai pertama. Semak bingkai pada 0.03 s, bukan hanya di tengah syot.
- Imbas semua bingkai untuk skrin kosong sebelum upload.
