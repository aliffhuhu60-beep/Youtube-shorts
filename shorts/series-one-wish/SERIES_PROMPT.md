ARAHAN KHAS SIRI: "One Wish"

Arahan ini HANYA untuk siri One Wish di channel Wondrift. Jangan gunakan gaya, watak, suara, format atau elemen siri ini dalam siri lain, kecuali Aliff mengarahkannya secara jelas. Garis merah dalam CLAUDE.md tetap terpakai dan mengatasi arahan ini.
Diminta oleh Aliff pada 2 Dis 2026: episod 30–40 s yang bersambung, narasi English, subscribe ringkas di hujung, video siap dari kod.
Pakej gaya asal: skill "blocky-pov-story-shorts" (gaya penyampaian sahaja; jalan cerita sendiri).
Jadual: ikut arahan Aliff setiap episod (Part 2: Sabtu, masa dipilih Claude).

1. KONSEP
- Di pekan Wishwell, setiap budak dapat SATU hajat pada hari jadi ke-12: tulis di kertas, jatuhkan ke Big Well. Peraturan: "Never look into the well."
- Narator: Milo (11, esok 12). POV orang pertama, laju, teruja, jenaka kering.
- Setiap episod "Part N", 30–40 s, berakhir dengan cliffhanger yang bersambung terus ke Part N+1.
- Nada: misteri ajaib + jenaka deadpan, untuk remaja dan dewasa. "Not made for kids". Tiada keganasan atau kengerian grafik.

2. WATAK (tetap; semua dalam rig.js → CAST / folk(i))
- Milo: rambut kerinting coklat gelap, sweater kuning mustard dengan tampalan kapal terbang kertas merah, seluar pendek biru tua, kasut merah.
- Mr. Dalton (jiran): botak, misai putih besar, cermin mata bulat, kemeja kotak merah, suspender coklat. Hajatnya: seekor kuda (yang kini tinggal dalam bilik airnya).
- Penduduk: Rig.folk(i) — rupa sama untuk indeks yang sama.
- Nama "Tobi" milik The Endless Train; jangan guna dalam siri ini.

3. DUNIA DAN KESINAMBUNGAN (kemas kini selepas setiap episod)
- Part 1: Milo menulis hajat sehari awal dan menjatuhkannya tanpa melihat. Pagi esok, kertas itu kering di atas bantalnya. Hajatnya dipangkah; di bawahnya tulisan tangan sambung (cursive) orang lain: "DON'T WISH. RUN." Babak dalam telaga: tangan gelap memegang dinding bata. Jam: 9 jam lagi.
- Part 2: 6 jam sebelum hari jadi. Milo bandingkan tulisan dengan baker (papan FRESH BREAD), Mayor Tom (topi tinggi, selempang kuning), Mr. Dalton (HORSE FOOD; kudanya kini ada peti surat "HORSE" dan dapat lebih banyak surat). Tiada yang sepadan. Rumah tertua di atas bukit (kosong 100 tahun): dinding penuh tulisan yang sama; di bawah terukir "MILO 1926". Telaga menyebut nama Milo (bisikan). Jam: 3 jam lagi.
- Misteri terbuka: siapa penulis nota? Tangan siapa dalam telaga? Apa berlaku bila jam tamat? Siapa Milo 1926 dan kenapa namanya sama?
- Rancangan arc (cadangan): P3 Milo kembali ke telaga pada malam itu dan suara dari dalam menjawab; Milo melanggar peraturan dan menjenguk ke dalam.
- Jadual: Part 2 dijadualkan terbit Sabtu 5 Dis 2026, 23:00 MYT (15:00 UTC = 10 pagi ET), kemuncak tontonan Shorts hujung minggu untuk penonton berbahasa Inggeris dan tidak bertembung dengan upload Cat Apocalypse 19:00.

4. GAYA VISUAL
- 3D blok mainan dari kod (Three.js): rig.js (watak, kuda), world.js (plaza golden/dusk/night, shaft, bedroom day/night/morning, bathroom, paper, hands). Set baharu mesti ditambah ke world.js.
- Palet: plaza = senja keemasan, bumbung merah/teal, lampu tali; malam = biru gelap + tanglung; bilik pagi = cahaya sejuk; dalam telaga = bata coklat + cahaya hangat dari atas.
- Penapis akhir: saturate 1.22, contrast 1.06, vignette, partikel habuk sentiasa ada.
- Satu baris skrip = satu shot. Jenis shot dipelbagaikan: selfie, POV tangan, wide, insert kertas/papan tanda, extreme close-up, dalam telaga.

5. FORMAT EPISOD (30–40 s)
- Hook ayat pelik + visual vertigo dalam telaga (0–2 s), label kertas "ONE WISH · PART N" di atas.
- Fakta dunia → jenaka kering → peraturan → insiden → misteri → senyap 0.8 s → REVEAL (boom + white flash) → GELUNG (ulang ayat hook) → cliffhanger → "Part N+1 is next. Subscribe, so you don't miss it."
- PENUTUP: kad nota kertas "ONE WISH / PART N+1" + cop getah merah "SUBSCRIBE" menghentak, bertukar hijau "SUBSCRIBED ✓" (~1.6 s). Tiada logo YouTube.

6. SUARA, BUNYI DAN KAPSYEN
- Narator (dipilih Aliff, sampel A): Kokoro am_puck (--lang en-us --speed 0.88), kemudian HANYA naikkan pitch secara ringan dengan resample:
  ffmpeg -af "asetrate=<SR>*1.3,aresample=44100,loudnorm=I=-14:TP=-1.5"  (SR = sample rate voice.mp3 dari voice_kokoro.py, biasanya 48000)
  Selepas itu bahagikan setiap nilai durations.txt dan masa subs.srt dengan 1.3.
  JANGAN guna rubberband atau naikkan pitch lebih tinggi: bunyinya jadi robot (ditolak Aliff 2 Dis 2026).
- Jeda hanya dengan "[pause 0.8] || -" sebelum reveal.
- Muzik disintesis dalam sound.py: celesta + pad + pizzicato bass, D minor, 110 bpm; nipis selepas peraturan; senyap sebelum reveal; pad gelap selepas reveal.
- SFX: whoosh + boom (hook), pop, ding, boing, pensel, desing jatuh, percikan bergema, burung, kertas berkeriuk, degupan jantung, boom pada "Run", detik jam, boom akhir, hentakan cop + loceng.
- Kapsyen: satu perkataan, huruf kecil, tiada tanda baca, Nunito Black, #E0FF00, outline hitam, pop-in, top 1150 px.

7. PENGELUARAN
- Folder: shorts/series-one-wish/epNN/: script.txt, voice.mp3, durations.txt, subs.srt, sound.py, mix.mp3, scene.html, final.mp4 (frames/, qa/ dan mp4 tidak masuk git).
- Render: node render.js epNN qa → semak qa_grid → node render.js epNN frames 30 [mula] [akhir] (2 proses selari) → python3 tools/make_short.py --frames epNN/frames --audio epNN/mix.mp3 --out epNN/final.mp4.
- Tajuk: "One Wish — Part N: <hook> 🌟". Kategori Film & Animation (1). Not made for kids. Hashtag: #shorts #story #mystery #animation #onewish #wondrift.
- Catat setiap episod dalam tracker/video-tracker.csv (ID baris W<N>).
