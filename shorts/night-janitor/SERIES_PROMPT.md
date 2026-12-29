# The Night Janitor: arahan khas

> Video tunggal (diluluskan Aliff 28 Dis 2026: premis + "satu video dahulu"). Gaya ini milik video ini sahaja; jangan bawa ke siri lain (CLAUDE.md Bahagian 4).
> Teknik diambil daripada `docs/rujukan/analisis-2d-gotik-pemburu.md`. Watak, cerita, set, muzik dan ayat semuanya asal.

## Cerita
Penjaga muzium memburu sesuatu yang mengalihkan patung setiap malam. Dia sendiri salah satu patung; patung lain hanya mahu memulangkannya.
Twist **tidak pernah disebut**. Petunjuk: tidak ingat bila mula bekerja · pelawat tidak bercakap, hanya ambil gambar · tidak pernah lapar · tangan sejuk dan retak · tapak kosong "MARBLE, 1924". Dia menafikan setiap satu. Ayat pusingan: "I put them back" → "They just put me back"; "Nice people." diulang.

## Gaya
- 9:16, 1080×1920, 24 fps; pose watak 12 kali sesaat, kamera lancar.
- **3D sebenar dengan rupa lukisan (teguran Aliff 28 Dis 2026):** semua watak, patung, dewan dan prop ialah model 3D three.js yang dibina dalam kod. Lorek dua tona, garis dakwat dikesan daripada penimbal ID + kedalaman (`toon3d.js`), jadi kamera boleh berpusing, melintas depan dan masuk bawah watak.
- **Fail:** `toon3d.js` (enjin, rangka `Rig3`), `janitor3d.js`, `statues3d.js`, `set3d.js`, `stage3d.js` (cahaya, kesan, kamera), `fight3d.js` (11 syot lawan), `acting3d.js` / `_b` / `_c` (babak cerita). `S3[nama]` menggantikan syot 2D lama dalam `scene.js`.
- **Patung:** marmar bertekstur, garis nipis, bayang lembut. Tukar gaya kartun → marmar (`setStone`) ialah twist visualnya. Bingkai akhir: mata kartun hidup dalam muka marmar.
- **Anatomi:** panjang tulang tetap, sendi bersambung dengan baju, jari membalut barang yang dipegang, tapak kaki terkunci pada lantai semasa memijak.
- **Kasut:** but kerja navy, muncung biru cerah, tali merah, kolar empuk, tapak getah krem beralur, hujung seluar berlipat. Semak `character-sheet.jpg` (`node test3d.js character-sheet.jpg sheet3d.js janitor3d.js`).
- **Gerakan:** ancang → laju → hentam → ikut lajak → tenang. Kepala dan skaf lewat sedikit daripada badan. Tiada pegun mati: nafas, kelip, tolakan kamera perlahan. Pukulan datang ke arah lensa, bukan rata di sisi; sudut kamera bertukar setiap pukulan.
- Penjaga: baju kerja hijau kebiruan, skaf merah, sarung tangan kuning, cermin mata bulat, rambut kerinting kelabu di sisi, anak kunci, mop.
- Palet: malam hijau kebiruan · siang ambar · bilik stor coklat hangat · subuh krem pucat (babak paling cerah, sebelum pendedahan). Kuning/merah hanya untuk penjaga.
- Impak: bintang putih 2 bingkai → jarum → serpihan batu.

## Audio
- Narator (teguran Aliff: jangan robotik, mesti bernada): Chatterbox TTS (MIT) membaca **satu petikan penuh** sekali gus supaya nadanya bersambung, kemudian dipotong ikut baris. Lima versi lakonan setiap petikan; pilih yang perkataannya tepat, lengkung nadanya paling luas (sasaran 3 semiton ke atas; versi pertama hanya ~1) dan paling hampir dengan suara rujukan. `voice_ref.wav` ialah suara rekaan daripada huraian teks (VoxCPM2, Apache-2.0), bukan klon orang sebenar.
- Suara 7–15 dB di atas muzik (>140 Hz); LRA ~6.5.
- Muzik (`sound.py`, disintesis): dron A minor + lagu kotak muzik 8 nota → petikan → senyap pada retak tangan → jam → 144 bpm taiko/ostinato → **senyap penuh** → lagu yang sama dalam nada hangat → pagi, nota akhir hilang.
- Hentakan bes hanya untuk pendedahan. Master -14 LUFS.
- Sari kata: satu perkataan, Outfit 800, perkataan akhir ayat emas `#FFCB47`.

## Bina semula
1. `python voice.py takes <kerja>/takes` (venv dengan chatterbox-tts) → `python voice.py cut <kerja>/takes <kerja>/lines` → `python align.py <kerja>/lines`
2. `node render.js json <kerja>` → `python sound.py <kerja>/lines <kerja>` (menulis `mix.wav` dan `words.json`)
3. `node render.js qa <kerja>/qa` → `node render.js frames <kerja>/frames [mula] [akhir]` (selari) → ffmpeg
