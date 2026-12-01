# 100 Days: Cat Apocalypse — Series Bible (nota latar)

> Arahan rasmi siri ini ialah `SERIES_PROMPT.md`. Fail ini menyimpan latar dan sejarah; jika bercanggah, `SERIES_PROMPT.md` menang.

Siri cerita bersambung di channel **Wondrift**. Satu keluarga kucing perlu survive 100 hari dalam zombie apocalypse.
Semua watak dilukis dalam kod (`cats.js`) supaya rupa mereka **sama tepat** dalam setiap episod.

## Format setiap episod
| Elemen | Peraturan |
|---|---|
| Panjang | 35–60 saat |
| Tajuk | `Day X/100: <kejadian> 🐱🧟` (cth. `Day 1/100: The Day The Humans Stopped Coming Home`) |
| Pembukaan (0–2 s) | Kaunter **DAY X/100** + bahaya terus kelihatan. Tiada intro. |
| Narator | Kokoro **`af_heart`** (`--lang en-us --speed 0.92`), suara pencerita siri ini. Kucing **tidak bercakap** — reaksi ditunjuk melalui muka & teks. |
| Bunyi | Muzik & SFX dijana sendiri (`tools/sfx_lib.py`, setiap episod ada `sound.py`) — tiada sampel luar, bebas copyright. |
| Kamera | Setiap shot ada keyframe kamera sendiri (dolly, whip-pan, snap zoom, Dutch tilt, gegaran) dalam `scene.html`. |
| Sari kata | `--caption-style paper --caption-size 17 --caption-margin 44`; baris kad grafik guna `|| -` (tiada sari kata). |
| Fakta survival | Setiap episod ada **1 fakta kucing sebenar** yang menyelamatkan mereka (cth. kucing nampak dalam gelap ~6× lebih baik daripada manusia). Ini yang buat siri ini "Wondrift". |
| Penutup | Cliffhanger + **pilihan penonton**: "Should they ___? Comment A or B." Episod seterusnya ikut undian terbanyak. |
| Nada | Thriller ringan + komedi untuk remaja/dewasa. Zombie **menakutkan tapi tidak ganas/berdarah**. Bukan "made for kids". |
| Playlist | Semua episod dalam playlist `100 Days: Cat Apocalypse`. |

## Watak
| Kucing | Siapa | Personaliti | Tanda visual |
|---|---|---|---|
| **Biscuit** | Ayah | Penakut, suka makan, tapi berani bila keluarga dalam bahaya | Oren tabby gemuk, topi **colander** |
| **Sage** | Ibu | Ketua, tenang, strategik | Kelabu, telinga koyak, **bandana merah** |
| **Pickles** | Anak | Nakal, ingin tahu, selalu cetus masalah | Hitam, **beg galas oren** |
| **Bean** | Bayi | Tidur di mana-mana; tanpa sengaja selalu selamatkan semua | Putih kecil, mata biru besar, **loceng emas** |
| **Shamblers** | Zombie | Perlahan, tertarik pada bunyi — **loceng Bean = bahaya & senjata** | Hijau, baju ungu, lengan terkapai |

Peraturan dunia: Shamblers buta-separa & tertarik pada **bunyi**. Kucing senyap & lincah = kelebihan.
Manusia pemilik mereka (tidak pernah ditunjuk muka) hilang pada Day 1 — misteri jangka panjang: *ke mana mereka pergi?*

## Arc pertama (Day 1–10)
| Day | Kejadian | Fakta survival | Pilihan penonton |
|---|---|---|---|
| **1** | Pemilik tidak pulang. Bunyi pelik di luar. Pickles tolak tingkap — Shambler pertama di halaman. Loceng Bean berbunyi... Shambler berpaling. | Telinga kucing boleh berpusing ~180° untuk kesan bunyi | **Hide under the bed (A)** or **escape through the cat flap (B)?** |
| **2** | Ikut undian. Makanan tinggal sedikit. Biscuit cuba buka peti sejuk. | Kucing boleh nampak dalam cahaya ~6× lebih malap daripada manusia | Raid the kitchen now (A) or wait for night (B)? |
| **3** | Misi malam ke dapur jiran. Bean hilang! | Kucing jatuh dengan "righting reflex" — sentiasa mendarat atas kaki | Search the garage (A) or follow the bell sound (B)? |
| 4–10 | Cari tempat selamat, jumpa kucing lain (sekutu/pengkhianat), petunjuk pertama ke mana manusia pergi | — | — |

## Kenapa ia boleh viral
- Format "100 Days" + kaunter hari → penonton subscribe untuk tahu Day seterusnya.
- Pilihan penonton → komen tinggi (isyarat algoritma kuat).
- Watak konsisten & unik → penonton sayang watak, bukan sekadar video.

## Cara hasilkan satu episod
```bash
E=shorts/series-cat100/day01
.venv/bin/python tools/voice_kokoro.py $E/script.txt --out $E --voice af_heart --lang en-us --speed 0.92
.venv/bin/python $E/sound.py
node tools/render_frames.js $E/scene.html <saat> $E/frames 30 $E/durations.txt
python3 tools/make_short.py --frames $E/frames --audio $E/mix.mp3 --srt $E/subs.srt --caption-pos bottom --caption-style paper --caption-size 17 --caption-margin 44 --out $E/final.mp4
```
