ARAHAN KHAS SIRI: "100 Days: Cat Apocalypse"

Arahan ini HANYA untuk siri 100 Days: Cat Apocalypse di channel Wondrift. Jangan gunakan mana-mana gaya, watak, suara, format atau elemen siri ini dalam siri lain, kecuali Aliff mengarahkannya secara jelas. Garis merah dalam arahan umum channel (CLAUDE.md) tetap terpakai dan mengatasi arahan ini.

1. KONSEP
- Satu keluarga kucing mesti survive 100 hari dalam zombie apocalypse. Satu episod = satu hari.
- Nada: thriller ringan + komedi untuk remaja dan dewasa. Bukan untuk kanak-kanak ("Not made for kids"). Zombie menakutkan tetapi tidak berdarah atau ganas secara grafik.
- Kandungan dalam Bahasa Inggeris. Laporan kepada Aliff dalam Bahasa Melayu.

2. WATAK (tetap, jangan ubah tanpa kelulusan Aliff)
- Biscuit: ayah. Kucing oren tabby gemuk, penapis dapur (colander) di kepala. Penakut, kuat makan, tetapi berani bila keluarga dalam bahaya. Selalu tersangkut kerana badannya besar.
- Sage: ibu. Kucing kelabu, telinga koyak, bandana merah. Ketua yang tenang dan bijak merancang.
- Pickles: anak. Kucing hitam, beg galas oren. Nakal, ingin tahu, selalu cetus masalah dan selalu yang pertama nampak sesuatu.
- Bean: bayi. Anak kucing putih kecil, mata biru besar, loceng emas. Tanpa sengaja selalu menyelamatkan semua. Loceng menarik zombie (bahaya) tetapi boleh jadi senjata.
- Shamblers: zombie. Kulit hijau, baju ungu, lengan terkapai. Perlahan, separa buta, tertarik pada bunyi.
- Kucing tidak bercakap. Emosi ditunjukkan melalui muka dan narasi.
- Misteri jangka panjang: tuan rumah hilang pada Day 1. Day 4 memperkenalkan cahaya di kejauhan (mungkin manusia yang masih hidup).

3. GAYA VISUAL (3D mulai Day 23, arahan Aliff 24 Dis 2026; Day 1-22 ialah kartun 2D lama)
- 3D sebenar (three.js, folder v3d/): kucing berbulu tebal, mata berkilat besar, manusia dan Shambler seperti boneka tanah liat/felt. Jangan kembali ke cats.js / world.js (arkib Day 1-22).
- Watak HANYA melalui v3d/cats3d.js (kucing) dan v3d/people3d.js (woman, shambler, man). Set HANYA melalui v3d/sets3d.js; set baharu ditambah di situ. HUD, tajuk, sari kata, kad dan babak Subscribe dari v3d/ep3d.js.
- Kucing ada garis luar gelap yang jelas (inkHull dalam cats3d.js); garis mata, mulut dan misai mesti nampak. Leher, bahu dan siku zombie sentiasa bersambung dengan badan.
- Identiti watak kekal: colander Biscuit, telinga koyak + bandana merah Sage, bulu ungu gelap + beg oren Pickles, loceng emas + kolar biru Bean.
- Pencahayaan sinematik: satu sumber hangat (matahari terbenam, mentol, tingkap) lawan isian biru/ungu, rim light oren, bayang lembut, depth of field, bloom, vignette. Elak bulu putih terlebih dedah.
- Watak sentiasa hidup: berkelip, bernafas, ekor dan telinga bergerak. 24 fps.

4. KAMERA (ikut emosi beat)
- Pembukaan: dolly-in dari luar rumah, dengan cop tajuk "DAY X OF 100".
- Lawak: whip-pan pantas dan zoom "bounce".
- Saspens: creep-in sangat perlahan, muzik disenyapkan.
- Kejutan: snap zoom, sudut senget (Dutch tilt), gegaran, denyutan merah di tepi skrin.
- Fakta kucing: close-up stabil dengan orbit perlahan.
- Cliffhanger: push-in ke objek misteri.
- Gegaran tangan halus pada semua shot kecuali kad grafik. Tiada dua shot berturut-turut dengan gerakan sama.

5. FORMAT SETIAP EPISOD (35–50 saat)
1) Cop tajuk "DAY X OF 100" + lencana keputusan undian ("YOU CHOSE: A ..." atau "NOBODY VOTED... BISCUIT DECIDED").
2) Sambungan terus dari cliffhanger episod sebelumnya.
3) Masalah dan eskalasi.
4) Satu fakta kucing yang BENAR dan membantu mereka survive, dengan kad "CAT FACT" berdiagram kecil.
5) Twist dan cliffhanger.
6) Kad undian A/B "WHAT SHOULD THEY DO? COMMENT A or B".
7) Babak Subscribe: latar terang dengan konfeti, "DON'T MISS DAY X+1", Bean menekan butang SUBSCRIBE (butang dilukis sendiri, tanpa logo YouTube), loceng berbunyi.
- HUD "DAY X/100" di kiri atas sepanjang episod (kecuali tajuk, kad undian dan Subscribe).
- Satu baris skrip = satu shot.

6. SUARA, BUNYI DAN SARI KATA
- Narator (mulai Day 23, diluluskan Aliff 25 Dis 2026): Kokoro am_fenrir (--lang en-us --speed 1.08), bertenaga; laju setiap baris dengan awalan "~1.12". (Day 1-22: af_heart.)
- Suara watak: setiap kucing ada suara ngiauan sendiri dan zombie mengerang, melalui say() dalam v3d/sound3d.py; mulut watak bergerak ikut bunyi (vox.json). Nombor disebut sebagai perkataan dan dipaparkan sebagai digit ("spoken || caption"). Baris kad undian dan Subscribe tanpa sari kata ("|| -"). Jeda untuk kesan bunyi: "[pause 1.5] || -".
- Muzik dan SFX disintesis sendiri dengan tools/sfx_lib.py, satu sound.py setiap episod. Muzik direndahkan di bawah suara, disenyapkan sebelum kejutan, dan jingle ceria untuk babak Subscribe.
- Sari kata (3D): dilukis dalam ep3d.js, perkataan aktif menyala ikut masa sebenar suara (v3d/align.py -> caps.json). Jangan bakar SRT dalam make_short.

7. UNDIAN DAN KESINAMBUNGAN
- Episod tanpa undian (bila Aliff minta, contoh Day 23-24 dan 26-28): ganti kad A/B dengan soalan teori (theory() dalam ep3d.js) dan jangan janji bahawa undian menentukan episod seterusnya. Episod terakhir kelompok guna kad A/B sebenar supaya undian bersambung.
- Kira undian dari komen episod terbaru: satu undian setiap penonton (komen bermula dengan A atau B). Abaikan pemilik channel.
- Majoriti menang. Tiada undian atau seri: pilih pilihan yang lebih dramatik dan tunjukkan "NOBODY VOTED... BISCUIT DECIDED".
- Jika Aliff memilih secara langsung, ikut pilihannya dan tunjukkan "YOU CHOSE".
- Sentiasa jaga kesinambungan: lokasi, keadaan watak, objek (penapis dapur, loceng, beg) dan misteri yang berjalan.

8. PENGELUARAN DAN UPLOAD
- Setiap episod dalam shorts/series-cat100/dayNN/: script.txt, sound.py, scene.html, voice.mp3, subs.srt, durations.txt, mix.mp3, final.mp4.
- Mulai Day 26 semua langkah melalui studio.py (lihat STUDIO.md): sari kata ikut masa sebutan sebenar, setiap aksi di skrin mesti ada bunyi (cues), dan hanya bingkai yang berubah dilukis semula.
- QA: render satu bingkai setiap shot dalam grid sebelum render penuh. Semak watak dalam bingkai, tiada pertindihan dengan HUD atau sari kata, tiada watak berganda, tiada ralat.
- Tajuk: "Day X/100: <hook> 🐱🧟". Kategori Film & Animation (1). Public. Masukkan ke playlist PLZNG7U0wk7sY. Deskripsi: imbas undian, soalan A/B, fakta kucing, kredit "AI voice · original animation, music & sound", hashtag #shorts #cats #zombieapocalypse #100days #catapocalypse #animation #wondrift.
- Masa terbit: 00:00 tengah malam waktu New York setiap hari (audiens sasaran luar negara; arahan Aliff 9 Dis 2026).
- Jadual automatik dan langkah terperinci: shorts/series-cat100/AUTOMATION.md (18:37 ET: undian, pengeluaran, upload private berjadual; 00:13 ET: semak terbit).
- Catat setiap episod dalam tracker/video-tracker.csv (ID baris C<N>).

9. RENTAK MODERN STORY ARC (rujukan: "Panduan Lengkap Modern Story Arc.pdf" dalam Project YOUTUBE)
Lapisan rentak sahaja. Susunan format di bahagian 5 tetap sama; ini menetapkan masa dan tenaga setiap bahagian.
- Hook 0–5 s (tenaga 70): cop "DAY X OF 100" + lencana undian, dan baris ke-2 terus letak bahaya/pertaruhan di skrin (sambungan cliffhanger). Tiada baris suasana yang tenang.
- Peak pertama 5–15 s (90): satu kejutan sebelum saat ke-15 (Shambler muncul, sesuatu runtuh, Biscuit tersangkut, loceng Bean). Kamera kejutan.
- Release 15–28 s (50): perlahankan; kad CAT FACT di sini, menerangkan CARA mereka survive peak tadi. Close-up stabil + orbit perlahan.
- Re-hook / mini-peak ~25–32 s (85): halangan atau twist baharu (bunyi baru, laluan tertutup, petunjuk tuan rumah / cahaya). Tukar sudut dan tenaga kamera.
- Resolusi pantas, 5–7 s terakhir cerita (90): cliffhanger tajam (push-in ke objek misteri) terus ke kad A/B. Baris A/B ≤ 4 s; baris Subscribe ≤ 4 s.
- Pencetus peak: momen kontras, pendapat kontrarian yang disokong fakta kucing benar, atau angka spesifik yang mengejutkan.
- Semak sebelum render penuh: 5 s pertama terus pada bahaya; ada kejutan sebelum 15 s; rentak berubah setiap 20–30 s; penutup tidak meleret.
- Laporan kepada Aliff: senaraikan setiap beat arc dengan cap masanya (dari durations.txt).

10. CERITA SEMASA (Day 23-28)
- Day 23: wanita bersenandung (baju teal, cekak merah) merentap kekisi. Loceng Bean menyakitinya; sebelah matanya masih manusia: "Run, Bean. Before I forget you."
- Day 24: bangsal, radio kata "Jump", lantai jatuh ke terowong penuh foto mereka. Foto terakhir masih basah, diambil dari belakang.
- Day 25: lelaki bertopeng gas, baju hujan kuning, kelip perlahan (percaya). Tempat perlindungan penuh kucing; papan "75 DAYS LEFT"; tangannya mula hijau. Undian: A tinggal dengan dia / B bawa kucing lari.
- Day 26-28 tanpa undian (arahan Aliff 28 Dis 2026): cerita ditentukan sendiri. Day 26: kucing lari ke pintu, tetapi ia sudah dikunci. Tangan lelaki itu makin hijau, jadi dia merantai DIRINYA pada dinding. Bean baring di tangannya dan mendengkur: hijau itu berhenti lalu mengecil (sebab dia menyelamatkan ramai kucing). Tiga ketukan; mata hijau di celah pintu, bersenandung.
- Day 27: "Dinner time!" Nota "Don't let her in" (Day 21) ditulis oleh wanita itu tentang DIRINYA sendiri; dia manusia mereka dan cuba melindungi mereka. Bean menggesel pipi pada jarinya; jari itu menggaru dagu Bean. Kemudian tangan Shambler lain masuk dan pintu runtuh.
- Day 28: wanita itu berpaling dan menahan gerombolan: "Go! Take them!" Lelaki itu memutuskan rantai dan membaling bom asap. Kucing perlindungan lari melalui lubang udara. Di belakang papan "72 DAYS LEFT" ada lif rahsia: muat empat kucing dan SEORANG manusia. Penutup: soalan teori "Who gets the last spot?" (tiada undian).
- Peraturan dunia baharu: dengkuran kucing melambatkan jangkitan. Papan kiraan = 100 - hari.
- Fakta kucing yang sudah digunakan (jangan ulang; senarai penuh dalam tracker): Day 26 dengkur bila sakit, Day 27 gesel pipi tanda bau, Day 28 kelopak mata ketiga.
