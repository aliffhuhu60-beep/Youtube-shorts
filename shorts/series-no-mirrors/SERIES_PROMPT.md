# No Mirrors Allowed — arahan siri

> Siri ini berdiri sendiri. Aliff **secara jelas** meminta gaya yang sama seperti One Wish (3D blok, suara am_puck), jadi rupa watak blok dan suara pencerita dibawa dari One Wish atas arahan beliau. Set, watak, palet, muzik, kad penutup dan format episod di bawah adalah milik siri ini sahaja.

## Konsep
Di pekan **Dullwater**, cermin diharamkan. Tingkap berkabus, sudu kayu, tasik diselimut. Peraturan: *"Never look at yourself after dark."* **Arlo (12)** tidak pernah melihat wajahnya sendiri — sehingga loteng mula berdengung dan dia menjumpai cermin lama Datuk yang hilang. Bayangannya berkelip **lambat**.

Emosi utama: seram-comel (creepy-cute) dengan sedikit lawak kering.

## Format
- YouTube Shorts 9:16, **45–55 s** (bawah 1 minit), Bahasa Inggeris, tajuk "Part N".
- Struktur: hook 1 saat (bayangan berkelip lambat) → dunia luas (pekan, tasik, menara jam) → misteri → klimaks cermin → cliffhanger → **baris meta** ("your phone screen is a mirror too") → 1.2 s skrin hitam (penonton nampak wajah sendiri) → kad akhir + SUBSCRIBE (hanya di hujung).
- Baris terakhir cerita mengulang baris pertama (gelung tontonan semula).
- Easter egg setiap episod: Datuk berdiri dalam latar dunia cermin (pintu terbuka di sana, tertutup di dunia sebenar). Kad akhir bertanya "Did you spot who was standing behind Arlo?" untuk komen.

## Watak (rig.js — satu sumber)
| Watak | Rupa |
|---|---|
| Arlo | rambut perang berpacak, baju biru, jeragat, kasut kuning |
| Bayangan Arlo | sama, tetapi ekspresi `stare` / `sly`, cahaya sejuk biru |
| Mom | sanggul, baju merah bata |
| Grandpa | rambut & janggut putih, cermin mata, kardigan — hilang bertahun-tahun lalu |

## Visual (three.js r149, render SwiftShader)
- `world.js`: pekan Dullwater (rumah blok, tingkap berkabus bercahaya, menara jam, papan tanda pintu masuk, tasik berselimut tampal-tampal, itik), rumah Arlo (bilik + dapur), loteng + cermin.
- Cermin = stencil buffer sebenar: dunia cermin (salinan loteng diterbalikkan) dilukis hanya dalam kaca; bayangan boleh bergerak berasingan daripada Arlo.
- `engine.js`: pasca-proses sinematik — ACES, bloom, depth of field, FXAA, vignette, grain, chromatic edge, gred warna setiap shot.
- Palet: malam biru sejuk + cahaya tingkap oren hangat; momen cermin = sian sejuk (#8fe6ff).
- Sari kata: putih, 3 perkataan sekali, perkataan penting sian bercahaya, perkataan belum disebut malap.

## Suara
- Kokoro `am_puck`, pitch ×1.30 (`voice.py`), master -14 LUFS.
- Bayangan bercakap dengan `{echo}` (pitch ×1.16 + chorus + gema).
- Tag skrip: `{s=kelajuan gap=jeda echo}`, `[pause N] || -`, kapsyen selepas `||`, `*perkataan*` = sorotan.

## Muzik & bunyi (`epNN/sound.py`, semua disintesis)
Kotak muzik (music box) E minor yang sedikit sumbang + dron sejuk. Bunyi kaca untuk momen cermin, guruh untuk peraturan, ketukan untuk tingkap, degupan jantung untuk jeda.

## Arka cerita (cadangan, 5 bahagian)
1. **The Mirror in the Attic** — cermin dijumpai, bayangan lambat, "Hi, Arlo.", jam berhenti, tingkap diketuk.
2. Bayangan mahu bertukar tempat; Arlo tahu Datuk masuk ke dalam cermin dahulu.
3. Kenapa cermin diharamkan: selepas gelap, bayangan hidup — dan semuanya terperangkap di sebalik tingkap berkabus.
4. Pertukaran: Arlo terperangkap dalam Dullwater terbalik, berjumpa Datuk.
5. Penamat: melarikan diri — dan pekan belajar melihat diri sendiri semula.

## Produksi
```
python3 voice.py epNN            # voice.mp3, durations.txt, lines.json
node render.js epNN qa           # satu bingkai setiap baris + hitam + kad akhir
node render.js epNN frames 30 0 730 & node render.js epNN frames 30 730 N   # 2 proses
python3 epNN/sound.py            # mix.mp3
python3 ../../tools/make_short.py --frames epNN/frames --audio epNN/mix.mp3 --out epNN/final.mp4
```
Jumlah masa = suara + 1.2 s hitam + 2.4 s kad akhir.
