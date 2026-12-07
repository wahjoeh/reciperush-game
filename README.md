# Recipe Rush · Procedure Text (SMA English Edition)

Game dapur super sibuk ala *Overcooked* / *Cooking Mama* yang digabung dengan gaya kreator tutorial TikTok,
untuk materi **Procedure Text** (Bahasa Inggris SMA): **Goal, Materials/Ingredients & Tools, Steps** serta
**imperative sentences, action verbs, sequence connectors, adverbs, dan numbers & measurements**.
Siswa menjadi kreator pemula yang membuka dapur/bengkel pop-up. Setiap level adalah **tiket pesanan** dari
pelanggan; setelah pesanan selesai, siswa **memposting video tutorial** yang menghasilkan *views*, *likes*,
dan **followers** (XP).

HTML, CSS, dan JavaScript murni. Tidak perlu build atau library. Semua gambar dibuat dengan CSS/SVG/emoji,
semua suara dan musik dibuat secara prosedural (WebAudio), suara pelanggan memakai text-to-speech browser.

## Menjalankan

Klik dua kali **`Mainkan.bat`**. Server menyala dan browser terbuka di **http://localhost:8790**.

Atau lewat terminal, dari folder ini:

```powershell
python -m http.server 8790 --bind 127.0.0.1
```

Untuk deploy, unggah seluruh folder ke Vercel / Netlify / GitHub Pages.

## Stasiun di dalam satu pesanan

Setiap pesanan memakai **3–6 stasiun** dengan urutan dan kejutan yang berbeda-beda.

| Stasiun | Materi | Skill | Di dalam game |
|---|---|---|---|
| 🛎️ **Order in** | Social function, **Goal** | Listening, Reading | Pelanggan memesan lewat suara (TTS). Siswa menjawab soal detail pesanan (bonus *Sharp Ears* kalau menjawab tanpa membuka teks), lalu memilih judul **goal** yang tepat — pengecohnya judul *recount, report, exposition, explanation*. |
| 🧺 **Prep station** | **Materials/Ingredients & Tools**, measurements | Vocabulary | Rak berantakan: seret (atau ketuk lalu ketuk nampan) bahan ke nampan *Ingredients/Materials* dan alat ke nampan *Tools*. Benda yang tidak dibutuhkan (mis. pasta gigi untuk luka bakar!) ditolak dengan penjelasan. Lalu soal takaran: *a pinch of salt, two cloves of garlic, a pair of scissors…* |
| 🔥 **Cook line** | **Steps** (urutan) & **action verbs** | Reading, Vocabulary | Tiket langkah meluncur di rel ala Overcooked. Ketuk langkah **berikutnya**, lalu pilih **kata kerja** yang tepat (*chop / stir / pour / fry / fold / glue / tap…*). Meter panas terus naik — terlalu lambat atau salah = **BURNT!** Ada **combo** untuk jawaban beruntun. |
| 🔗 **Connector combo** | **Sequence connectors** & **adverbs** | Grammar | Pasang chip *First / Then / Next / After that / Finally* di awal setiap langkah dan adverb (*gently, for three minutes, until fragrant…*) di tempat kosong. Pengecoh: *However, Because, In conclusion, Yesterday*, adverb yang tidak logis. |
| 🩹 **Fix the recipe** | Kesalahan umum | Grammar, Reading | Resep kiriman penonton penuh kesalahan: kalimat bukan imperative (*You must to chopped…*), urutan salah, connector salah, takaran aneh, bahan hilang, atau saran P3K yang berbahaya. Ketuk baris yang salah, pilih perbaikannya. |
| 🎬 **Film it** | Menulis langkah sendiri | Writing | Siswa **mengetik 2–3 langkah** untuk caption video. Pemeriksa otomatis + sorotan warna langsung di layar HP. |
| 📲 **Post** | Teks procedure utuh | — | Video diunggah: views, likes, komentar penonton, bintang, laporan skor per skill, **teks procedure lengkap berlabel** (bisa disalin/dicetak), dan daftar kesalahan beserta alasannya (Bahasa Indonesia). |

### Pemeriksa caption (Film it)

2–3 kalimat · huruf kapital & titik · setiap langkah diawali **kata kerja imperative** (boleh didahului connector
atau adverb; mendeteksi *chopped/chops/chopping* dan subjek *You/We*) · ada **connector urutan** · ada
**takaran/angka atau adverb** · tanpa *you will / you must / you should* · sesuai topik.
Warna: <b>hijau</b> = verb, <b>biru</b> = connector, <b>oranye</b> = quantity, <b>ungu</b> = adverb, <b>merah</b> = masalah.

## Pesanan (10 level, 3 dapur)

| Dapur | Pesanan |
|---|---|
| 🍳 **Warung Kitchen** | 🧋 Iced Sweet Tea (es teh manis) · 🍌 Banana Fritters (pisang goreng, ⚡ *Rush hour*) · 🍛 Simple Nasi Goreng (dimulai dari resep penonton yang berantakan) · 🍉 Fresh Es Buah (🌑 *Blackout*: tiket langkah hanya dibacakan) |
| 🛠️ **DIY & Life Hacks** | 📦 Cardboard Phone Stand · 🌱 Kangkung in a Bottle (hidroponik sumbu) · 🛵 Order a Ride on *JalanYuk* (aplikasi ojek online fiktif) |
| 🧪 **Lab & Safety** | 🧪 Simple Water Filter (keenam stasiun) · 🩹 First Aid for a Minor Burn (⚡ *Rush hour*; air mengalir sejuk 10–20 menit, tanpa es/pasta gigi/mentega, tutup longgar) · 🔐 A Strong Password (🌑 *Blackout*) |

Dapur berikutnya terbuka setelah satu pesanan di dapur sebelumnya berhasil (≥ 55%). Guru bisa mencentang
**Teacher mode: unlock all orders** di halaman pesanan.

> Semua tokoh, channel, aplikasi (JalanYuk, YukPay), dan merek di dalam game ini **fiktif**, dibuat untuk latihan.

## Fitur lain

Profil kreator dengan 8 avatar koki · followers (XP) & 8 level channel · 15 lencana · bintang per pesanan ·
**Endless Service** (mode arcade: soal kata kerja, connector, takaran, dan imperative secepat kilat sampai
3 hidangan gosong) · **Relaxed mode** (tanpa timer) di Settings · kata bergaris yang bisa diketuk (definisi +
arti Indonesia + contoh + audio) dan **Word Bank** · **Chef’s Handbook** berbahasa Indonesia (social function,
generic structure, language features, action verbs, takaran, kesalahan umum, contoh teks berlabel) ·
terjemahan Indonesia (tombol **ID**) · drag & drop yang juga bisa dengan ketuk (ramah HP) · musik & efek
suara prosedural · progres tersimpan di `localStorage`.

## Menambah pesanan

Salin `js/recipes/esteh.js`, ubah isinya, tambahkan `<script>` di `index.html`, lalu jalankan validator
(skema lengkap ada di bagian atas file validator; validator juga memastikan setiap langkah benar-benar
kalimat imperative dan contoh caption lolos pemeriksa):

```powershell
node tools/check-recipes.js
```

Setelah mengubah file JS/CSS, naikkan angka `?v=` di `index.html`.
