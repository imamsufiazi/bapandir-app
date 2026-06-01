---
name: prd-assets
description: >
  Muat saat mengerjakan task yang menyentuh sistem visual (token warna/palet sasirangan),
  desain maskot & state machine Rive, animasi Lottie, pipeline aset AI, atau akurasi
  representasi budaya Banjar. Contoh task: F0-02 (token warna), F1-21 (MascotPlayer),
  F1-16 (Onboarding visual), F1-17 (tema peta level).
---

# PRD Aset Desain — Bapandir

> **Sistem Visual, Karakter, Animasi & Aset Budaya** untuk web app pembelajaran bahasa Banjar bergaya Duolingo, mobile-first.

| Atribut           | Keterangan                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| **Nama Produk**   | Bapandir                                                                                                                        |
| **Tipe Dokumen**  | PRD Turunan — Aset Desain & Identitas Visual                                                                                    |
| **Versi**         | v1.0                                                                                                                            |
| **Tanggal**       | 2026-05-29                                                                                                                      |
| **Mengacu pada**  | PRD Master Bapandir v1.1 (AI-first) · PRD Frontend v1.0 · PRD Backend & Database v1.0                                           |
| **Pemilik**       | Art Director / Product Designer                                                                                                 |
| **Pipeline Aset** | AI Image Generation → Vektorisasi/Cleanup → Rigging & Animasi (Rive / AE+Bodymovin) → Ekspor (.riv / Lottie .json / SVG / WebP) |
| **Audiens**       | Desainer, ilustrator, animator, frontend, validator budaya, pemilik produk                                                      |

> **⚠️ Catatan keselarasan (WAJIB DIBACA):**
> Dokumen ini turunan dari **PRD Master v1.1 (AI-first)**. Prinsip yang mengikat aset desain:
>
> - **Aset visual digenerasi AI** (image generation), namun **wajib lolos tinjauan manusia** untuk akurasi & kehormatan budaya Banjar (PRD Master §8.4). Bukan dekorasi dangkal atau stereotip.
> - **Keterbatasan jujur:** animasi vektor berkualitas produksi **belum bisa** digenerasi AI end-to-end. AI menghasilkan **desain statis**; animasi tetap dikerjakan manusia via Rive/AE (lihat §3.4).
> - **Transparansi validasi adalah bagian identitas produk**, bukan sekadar elemen teknis. `ValidationBadge` punya bobot desain setara elemen gamifikasi inti (§5.6).
> - **Akurasi budaya > kelengkapan estetik.** Elemen budaya spesifik (pakaian adat, ornamen, simbol) yang diragukan akurasinya ditandai untuk tinjauan, bukan ditayangkan begitu saja.
> - Jika ada konflik prinsip/arah → **PRD Master menang**. Untuk detail aset visual → dokumen ini menang.

---

## Daftar Isi

1. [Art Direction & Design Language](#1-art-direction--design-language)
2. [Spesifikasi Karakter](#2-spesifikasi-karakter)
3. [Set Animasi per Karakter](#3-set-animasi-per-karakter)
4. [Aset Elemen Budaya Banjar](#4-aset-elemen-budaya-banjar)
5. [Aset UI Gamifikasi](#5-aset-ui-gamifikasi)
6. [Spesifikasi Teknis Aset](#6-spesifikasi-teknis-aset)
7. [Checklist Aset Lengkap](#7-checklist-aset-lengkap)
8. [Lampiran](#8-lampiran)

---

## 1. Art Direction & Design Language

### 1.1 Filosofi Visual

Bapandir tampil **simpel, clean, dan ramah anak**, namun **berciri khas Banjar yang jelas** — bukan template edukasi generik yang ditempeli ornamen daerah. Prinsipnya: _"clean canvas, Banjar soul"_. Ruang putih lega ala Duolingo memberi fokus belajar; identitas Banjar hadir lewat **palet sasirangan, ornamen motif yang terkurasi, dan karakter berpakaian adat yang akurat** — diterapkan dengan disiplin, tidak memenuhi seluruh layar.

Tiga kata kunci tone & mood: **hangat, membumi, membanggakan.** Visual mengajak dan merayakan, tidak menggurui atau mengeksotiskan budaya.

### 1.2 Palet Warna

Palet diturunkan dari motif **sasirangan** (kain khas Banjar dengan teknik jahit-celup), kayu rumah adat, dan nuansa sungai. Strategi: **2 warna dominan + 1 warna aksen + netral**, agar tetap clean.

**Warna Dominan**

| Token               | Nama          | Hex       | Penggunaan                                         |
| ------------------- | ------------- | --------- | -------------------------------------------------- |
| `--color-primary`   | Kuning Kunyit | `#E8A720` | Warna brand utama, CTA, highlight XP, aksen energi |
| `--color-secondary` | Hijau Sungai  | `#2E8B6F` | Aksi sukses, progres positif, elemen "benar"       |

**Warna Aksen**

| Token              | Nama                   | Hex       | Penggunaan                                                                |
| ------------------ | ---------------------- | --------- | ------------------------------------------------------------------------- |
| `--color-accent`   | Merah Marun Sasirangan | `#9B2D30` | Aksen kuat, lentera streak, badge istimewa, elemen "salah" (versi lembut) |
| `--color-accent-2` | Ungu Terong            | `#6B4A7A` | Aksen sekunder, elemen istimewa/langka, ornamen                           |

**Netral**

| Token             | Nama         | Hex       | Penggunaan                                                 |
| ----------------- | ------------ | --------- | ---------------------------------------------------------- |
| `--color-bg`      | Krem Kain    | `#FBF6EC` | Latar utama aplikasi (hangat, bukan putih dingin)          |
| `--color-surface` | Putih Krem   | `#FFFDF8` | Kartu, modal, permukaan terangkat                          |
| `--color-wood`    | Coklat Kayu  | `#7A5A3A` | Aksen kayu rumah adat, border tebal, teks heading sekunder |
| `--color-ink`     | Coklat Tua   | `#3A2C20` | Teks utama (lebih hangat dari hitam murni)                 |
| `--color-muted`   | Coklat Pudar | `#9B8B78` | Teks sekunder, placeholder, divider                        |

**Warna Status Validasi** (selaras PRD Frontend §3.2 — **tidak boleh** disamarkan)

| Token                 | Nama         | Hex       | Status            |
| --------------------- | ------------ | --------- | ----------------- |
| `--color-validated`   | Hijau Tenang | `#2E8B6F` | `human_validated` |
| `--color-unvalidated` | Amber Lembut | `#D99A2B` | `ai_generated`    |
| `--color-flagged`     | Abu-Oranye   | `#B07A4A` | `flagged`         |

> **Aturan kontras:** seluruh kombinasi teks/latar wajib lolos **WCAG AA** (PRD Frontend §9). Warna **tidak boleh** menjadi satu-satunya pembeda benar/salah/status — selalu didampingi ikon + label.

### 1.3 Tipografi

Font mendukung karakter Latin penuh (cukup untuk Indonesia & Banjar yang ditulis Latin), terasa **hangat, bulat, ramah anak**, namun tetap terbaca jernih di layar kecil.

| Peran                 | Font (rekomendasi)  | Alasan                                                                              | Fallback                |
| --------------------- | ------------------- | ----------------------------------------------------------------------------------- | ----------------------- |
| **Display / Heading** | `Baloo 2`           | Bulat, hangat, playful tapi solid; sangat ramah anak                                | `Quicksand`, sans-serif |
| **Body / UI**         | `Plus Jakarta Sans` | Modern, netral-hangat, sangat terbaca di mobile; buatan Indonesia (relevansi lokal) | `Inter`, system-ui      |
| **Angka / Skor**      | `Baloo 2` (tabular) | Konsisten dengan heading, nyaman untuk XP/skor besar                                | —                       |

**Skala tipografi (mobile-first, rem):**

| Token          | Ukuran         | Penggunaan                      |
| -------------- | -------------- | ------------------------------- |
| `text-display` | 32px / 2rem    | Judul layar hasil, naik level   |
| `text-h1`      | 24px / 1.5rem  | Judul halaman                   |
| `text-h2`      | 20px / 1.25rem | Sub-judul, judul kartu          |
| `text-body`    | 16px / 1rem    | Teks utama, soal                |
| `text-sm`      | 14px           | Label sekunder, metadata dialek |
| `text-xs`      | 12px           | Caption, label badge validasi   |

> Semua font di-_self-host_ (woff2) untuk performa & menghindari ketergantungan pihak ketiga; subset Latin saja untuk ukuran minimal (PRD Frontend §8).

### 1.4 Gaya Ilustrasi

- **Flat vector** dengan **outline lembut** (stroke coklat kayu tipis ~2–3px) dan **shading minimal** (satu-dua tingkat bayangan datar, tanpa gradient kompleks). Memberi kesan ramah anak sekaligus ringan untuk web.
- **Bentuk membulat** (rounded corners, sudut karakter & objek tidak tajam) untuk nuansa hangat.
- **Tekstur sasirangan halus** boleh muncul sebagai detail pada kain/pakaian, namun disederhanakan agar tetap clean di ukuran kecil.
- **Palet terkontrol:** tiap ilustrasi memakai subset palet §1.2 (3–5 warna), tidak menggunakan seluruh palet sekaligus.
- **Mood:** cerah, ramah, sedikit naif/childlike, tidak realistis. Menghindari karikatur etnis.

### 1.5 Panduan Elemen UI Beridentitas Banjar (tanpa berlebihan)

| Elemen           | Penerapan Banjar                                                     | Batas (agar tidak berlebihan)                   |
| ---------------- | -------------------------------------------------------------------- | ----------------------------------------------- |
| **Border kartu** | Garis tipis bermotif sasirangan pada sisi tertentu (mis. sisi atas)  | Bukan seluruh tepi; motif sangat disederhanakan |
| **Divider**      | Pola sasirangan horizontal halus, opacity rendah                     | Hanya 1–2 per layar                             |
| **Tombol**       | Bentuk membulat + warna kunyit/hijau; ikon ornamen kecil opsional    | Tidak memenuhi tombol dengan motif              |
| **Latar layar**  | Krem kain + ornamen sungai/sasirangan **sangat samar** (opacity ≤8%) | Tidak mengganggu keterbacaan konten             |
| **Header**       | Siluet Rumah Bubungan Tinggi atau garis sungai sebagai aksen tipis   | Dekoratif, bukan fokus                          |

> **Prinsip pagar pengaman (PRD Master §8.4):** ornamen budaya hadir sebagai _aksen berirama_, bukan _wallpaper_. Bila ragu, kurangi.

---

## 2. Spesifikasi Karakter

> **Catatan validasi budaya:** setiap prompt AI di bawah menekankan akurasi pakaian/atribut adat Banjar. Hasil generasi **wajib ditinjau manusia** (idealnya validator berlatar budaya Banjar) sebelum dipakai. Atribut yang diragukan (mis. detail laung, motif sasirangan spesifik) ditandai untuk koreksi, bukan ditayangkan apa adanya.

### 2.1 Galuh — Maskot Utama (Perempuan)

| Atribut             | Detail                                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Nama**            | Galuh (sebutan akrab untuk anak perempuan dalam budaya Banjar)                                                         |
| **Usia tampak**     | ~8 tahun                                                                                                               |
| **Deskripsi fisik** | Anak perempuan ceria, pipi bulat sehat, mata besar ekspresif, rambut hitam diikat/dikepang sederhana, senyum lebar     |
| **Pakaian adat**    | Baju dengan kain bermotif **sasirangan** (warna kunyit/hijau dominan), sederhana & nyaman untuk anak, tidak berlebihan |
| **Kepribadian**     | Ceria, ekspresif, antusias, suportif; "teman belajar" yang menyemangati                                                |
| **Peran dalam app** | Maskot utama & pemandu; muncul di onboarding, sesi soal, layar hasil; reaksi emosional atas jawaban benar/salah        |
| **Tool animasi**    | **Rive** (interaktif, state machine)                                                                                   |

**Prompt AI image generation (Galuh):**

```
Flat vector illustration of a cheerful 8-year-old Indonesian girl character,
children's mascot style, rounded friendly shapes, soft brown outline.
She wears a simple traditional South Kalimantan (Banjar) outfit made of
sasirangan fabric with turmeric-yellow and green motifs, comfortable and
child-appropriate. Big expressive eyes, round healthy cheeks, warm wide smile,
black hair in a simple braid. Minimal flat shading, no gradients, clean
background. Warm, friendly, proud mood. Color palette: turmeric yellow #E8A720,
river green #2E8B6F, cream #FBF6EC. Full body, front-facing, neutral idle pose,
centered, generous padding around character. NOT a stereotype, respectful and
authentic Banjar cultural representation.
```

> Variasi pose untuk tiap state animasi digenerasi dengan prompt yang sama + deskripsi pose (lihat §3).

### 2.2 Anang — Maskot Utama (Laki-laki)

| Atribut             | Detail                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| **Nama**            | Anang (sebutan akrab untuk anak laki-laki dalam budaya Banjar)                                                                        |
| **Usia tampak**     | ~8 tahun                                                                                                                              |
| **Deskripsi fisik** | Anak laki-laki jenaka, ekspresif, mata cerdas, senyum jahil ramah                                                                     |
| **Pakaian adat**    | **Baju taqwa** (busana muslim khas, lazim dalam tradisi Banjar) dengan **laung** (ikat kepala tradisional Banjar) bermotif sasirangan |
| **Kepribadian**     | Jenaka, humoris, penyemangat dengan cara santai; pelengkap energi Galuh                                                               |
| **Peran dalam app** | Maskot utama alternatif/pendamping; bisa dipilih user atau muncul bergantian; reaksi jenaka pada feedback                             |
| **Tool animasi**    | **Rive** (interaktif, state machine)                                                                                                  |

**Prompt AI image generation (Anang):**

```
Flat vector illustration of a playful, witty 8-year-old Indonesian boy character,
children's mascot style, rounded friendly shapes, soft brown outline.
He wears a traditional South Kalimantan (Banjar) "baju taqwa" (modest tunic-style
shirt) and a "laung" (traditional Banjar head wrap) with subtle sasirangan motif.
Bright clever eyes, friendly cheeky smile. Minimal flat shading, no gradients,
clean background. Warm, fun, encouraging mood. Color palette: turmeric yellow
#E8A720, maroon #9B2D30, river green #2E8B6F, cream #FBF6EC. Full body,
front-facing, neutral idle pose, centered, generous padding. Respectful and
authentic Banjar cultural representation, NOT a caricature or stereotype.
```

### 2.3 Datu/Kai — Tetua Bijak

| Atribut             | Detail                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Nama**            | Datu/Kai ("kakek"/tetua dalam budaya Banjar)                                                                   |
| **Usia tampak**     | Lansia, ~65–70 tahun                                                                                           |
| **Deskripsi fisik** | Tetua berwibawa namun ramah, jenggot/kumis putih rapi, kerutan senyum, mata teduh bijak                        |
| **Pakaian adat**    | **Pakaian adat Banjar lengkap** — busana formal dengan kain sasirangan, laung/destar, kesan terhormat          |
| **Kepribadian**     | Bijak, tenang, hangat; sumber pengetahuan & kearifan                                                           |
| **Peran dalam app** | Muncul di **layar penjelasan, tips, catatan budaya (F12)**, dan pengenalan konsep baru; "suara" konteks budaya |
| **Tool animasi**    | **Rive** (state terbatas: bicara, idle, melambai) atau Lottie bila kemunculan jarang                           |

**Prompt AI image generation (Datu/Kai):**

```
Flat vector illustration of a wise, kind elderly Banjar (South Kalimantan)
grandfather character, around 65-70 years old, children's-book mascot style,
rounded friendly shapes, soft brown outline. He wears complete traditional Banjar
formal attire with sasirangan fabric and a traditional head wrap (laung/destar),
dignified and respectful. Neat white beard, gentle wrinkled smile, calm wise eyes.
Minimal flat shading, no gradients, clean background. Warm, wise, reassuring mood.
Color palette: maroon #9B2D30, eggplant purple #6B4A7A, wood brown #7A5A3A,
cream #FBF6EC. Full body, front-facing, calm pose, centered, generous padding.
Authentic and respectful Banjar elder representation, NOT a stereotype.
```

### 2.4 Acil — Penjual Pasar Terapung

| Atribut                  | Detail                                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| **Nama**                 | Acil ("bibi"/perempuan dewasa dalam budaya Banjar)                                                                           |
| **Usia tampak**          | Dewasa, ~40–50 tahun                                                                                                         |
| **Deskripsi fisik**      | Perempuan ramah pekerja keras, senyum hangat, perawakan sederhana                                                            |
| **Pakaian adat/atribut** | **Tanggui** (topi lebar anyaman khas Banjar) + berada di atas **jukung** (perahu kecil) berisi dagangan (buah, sayur, wadai) |
| **Kepribadian**          | Ramah, cekatan, hangat khas pedagang pasar                                                                                   |
| **Peran dalam app**      | Muncul di **tema pasar & transaksi** (berbelanja, angka, makanan); konteks dialog jual-beli                                  |
| **Tool animasi**         | **Rive** atau Lottie (kemunculan tematik)                                                                                    |

**Prompt AI image generation (Acil):**

```
Flat vector illustration of a friendly middle-aged Banjar (South Kalimantan)
market woman vendor, around 45 years old, children's-book mascot style, rounded
shapes, soft brown outline. She wears a wide woven traditional "tanggui" hat and
sits in a small wooden boat "jukung" filled with colorful fruits, vegetables and
traditional cakes (wadai). Warm welcoming smile, simple modest clothing with
subtle sasirangan accent. Minimal flat shading, no gradients, clean background.
Cheerful floating-market mood. Color palette: turmeric yellow #E8A720, river green
#2E8B6F, maroon #9B2D30, cream #FBF6EC. Centered, generous padding. Authentic and
respectful representation of a Banjar floating market vendor, NOT a stereotype.
```

### 2.5 Bekantan — Companion Creature

| Atribut             | Detail                                                                                                                                                                |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nama**            | Bekantan (monyet hidung panjang, satwa endemik ikonik Kalimantan)                                                                                                     |
| **Deskripsi fisik** | Versi _chibi_/lucu: tubuh mungil, hidung khas membulat lucu (tidak grotesk), bulu coklat-oranye, mata besar ramah                                                     |
| **Peran dalam app** | **Companion/"pet"** yang mengikuti progres user — bukan karakter utama. Tumbuh/berubah ekspresi seiring streak & XP; muncul kecil di pojok atau di samping level path |
| **Kepribadian**     | Lucu, setia, reaktif terhadap pencapaian user                                                                                                                         |
| **Tool animasi**    | **Rive** (reaktif terhadap state progres) atau Lottie loop sederhana                                                                                                  |

**Prompt AI image generation (Bekantan):**

```
Flat vector illustration of a cute chibi-style proboscis monkey (bekantan),
the iconic endemic animal of South Kalimantan, children's mascot style.
Small rounded body, soft orange-brown fur, distinctive rounded nose (cute and
endearing, NOT grotesque), big friendly eyes, tiny limbs. Minimal flat shading,
no gradients, clean background. Adorable, loyal companion-pet mood. Color palette:
warm orange-brown, cream #FBF6EC, accents of river green #2E8B6F. Full body,
front-facing, happy idle pose, centered, generous padding. Friendly companion
creature, appealing to children.
```

---

## 3. Set Animasi per Karakter

### 3.1 Daftar State Animasi (selaras State Machine Maskot — PRD Frontend §5.1)

Tiap **maskot utama** (Galuh, Anang) memiliki set lengkap. Karakter pendukung (Datu/Kai, Acil) memiliki subset sesuai peran. Bekantan punya set reaktif-progres.

| State                            | Pemicu (PRD Frontend §5.1) | Loop?              |
| -------------------------------- | -------------------------- | ------------------ |
| `idle`                           | Default menunggu interaksi | Ya                 |
| `welcome` (melambai/menyambut)   | Onboarding & masuk sesi    | Tidak → idle       |
| `happy` (senang/merayakan)       | Jawaban benar              | Tidak → idle       |
| `encourage` (sedih/menyemangati) | Jawaban salah              | Tidak → idle       |
| `talking` (berbicara)            | Penjelasan/tips/dialog     | Ya (selama bicara) |
| `thinking` (berpikir)            | Loading data/audio         | Ya                 |
| `celebrate`                      | Sesi selesai/lulus         | Tidak → idle       |
| `sleepy`                         | Hearts habis/sesi dijeda   | Ya                 |

> **Prinsip emosi (PRD Master §6, Frontend §5.1):** state `encourage` bernada **mendukung, bukan mengejek**. Kegagalan harus terasa aman. Tidak ada animasi yang mempermalukan kesalahan.

### 3.2 Deskripsi Gerakan per State

| State       | Deskripsi gerakan spesifik                                                                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `idle`      | Napas halus naik-turun, kedipan mata sesekali, sedikit ayunan badan/kepala. Sangat halus, tidak mengganggu.                                   |
| `welcome`   | Melambaikan satu tangan, kepala sedikit miring, senyum melebar; sekali putaran lalu kembali idle.                                             |
| `happy`     | Lompat kecil / angkat dua tangan, mata berbinar, mungkin "tepuk tangan" singkat; partikel kecil (bintang sasirangan) opsional.                |
| `encourage` | Ekspresi simpati lembut (alis naik, senyum kecil), gestur "ayo lagi" (mengepalkan tangan semangat / mengangguk), **tanpa** ekspresi mengejek. |
| `talking`   | Mulut bergerak loop, tangan bergestur menjelaskan, kepala mengangguk ringan. Dipakai saat audio/teks penjelasan tampil.                       |
| `thinking`  | Tangan di dagu, mata melirik ke atas, gelembung pikir kecil; loop tenang sebagai indikator loading ramah.                                     |
| `celebrate` | Lompat besar / angkat tangan, konfetti motif sasirangan, ekspresi gembira penuh; lebih ekspresif dari `happy`.                                |
| `sleepy`    | Menguap, mata setengah tertutup, sedikit goyah; menandakan jeda (hearts habis) tanpa kesan menghukum.                                         |

**Subset karakter pendukung:**

| Karakter     | State yang dibuat                                                                                             |
| ------------ | ------------------------------------------------------------------------------------------------------------- |
| **Datu/Kai** | `idle`, `talking`, `welcome` (utamanya untuk layar tips/penjelasan)                                           |
| **Acil**     | `idle`, `talking`, `happy` (konteks pasar/transaksi)                                                          |
| **Bekantan** | `idle`, `happy` (saat user berprestasi), `sleepy` (saat user lama tidak aktif), reaksi mikro saat streak naik |

### 3.3 Rekomendasi Tool: Rive vs Lottie

| Kriteria           | **Rive**                                                                            | **Lottie / react-lottie-player**                                                                       |
| ------------------ | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Cocok untuk**    | Maskot utama interaktif (Galuh, Anang, Bekantan companion)                          | Animasi dekoratif sederhana, ikon bergerak, loop satu arah                                             |
| **State machine**  | ✅ Native, transisi antar-state mulus dikontrol kode (cocok untuk `useMascotState`) | ❌ Tidak ada; perlu ganti file/segment manual                                                          |
| **Ukuran file**    | Ringan (.riv vektor + runtime efisien)                                              | Bisa membengkak bila kompleks (JSON)                                                                   |
| **Interaktivitas** | ✅ Input/trigger runtime (mis. "jawaban benar" → state happy)                       | Terbatas (play/segment)                                                                                |
| **Workflow**       | Editor Rive (rigging + state machine sekaligus)                                     | Desain di AE → ekspor Bodymovin → .json                                                                |
| **Rekomendasi**    | **Maskot utama & companion** (state machine kompleks)                               | **Aset dekoratif**: lentera streak, ikon kategori bergerak, konfetti, transisi sederhana, badge unlock |

**Keputusan:**

- **Rive** → Galuh, Anang, Bekantan, dan (bila perlu state machine) Datu/Kai & Acil. Sinkron dengan kebutuhan `MascotPlayer` + `useMascotState` (PRD Frontend §5.1).
- **Lottie** → animasi dekoratif: api/lentera streak, count-up XP, konfetti naik level, badge unlocked toast, ikon loading sederhana. Diputar via `react-lottie-player` (`dynamic import`, `ssr:false` — PRD Frontend §5.3).

### 3.4 Catatan Jujur: Keterbatasan AI & Pipeline Realistis

> **Penting & wajib dipahami tim:** Sesuai prinsip AI-first PRD Master, **desain visual digenerasi AI** — tetapi **animasi vektor berkualitas produksi BELUM bisa digenerasi AI end-to-end**. AI image generation menghasilkan **gambar statis** (per pose), bukan rig animasi siap pakai dengan state machine. Klaim sebaliknya akan menyesatkan perencanaan.

**Pipeline realistis (per karakter):**

```
1. GENERATE DESAIN (AI)
   - Prompt AI image generation → beberapa pose kunci (idle, happy, encourage, dll.)
   - Tinjauan manusia: akurasi budaya + konsistensi karakter antar-pose
   - Pilih/iterasi hingga desain final disepakati

2. CLEANUP & VEKTORISASI (manusia)
   - Trace/redraw hasil AI menjadi vektor bersih (Illustrator/Figma/Inkscape)
   - Pisahkan layer/part (kepala, mata, tangan, badan) untuk rigging
   - Pastikan style konsisten lintas karakter

3. RIGGING & ANIMASI (manusia)
   Jalur A (Rive — maskot interaktif):
     - Import part ke Rive → buat bones/rig → buat tiap state → susun State Machine
     - Definisikan input/trigger (mis. trigger "correct", "wrong") yang dipanggil frontend
   Jalur B (Lottie — dekoratif):
     - Animasi di After Effects → ekspor via Bodymovin → .json

4. EKSPOR & INTEGRASI
   - Rive → .riv  (dipakai @rive-app/react-canvas)
   - Lottie → .json (dipakai react-lottie-player)
   - Optimasi ukuran, uji di mobile, serahkan ke frontend
```

**Konsistensi karakter antar-pose** adalah tantangan utama AI image generation (karakter bisa "berubah wajah"). Mitigasi: gunakan satu pose master sebagai referensi, manfaatkan fitur konsistensi karakter pada tool yang mendukung, dan **andalkan tahap cleanup manusia** sebagai penjamin konsistensi final. Untuk maskot utama, mungkin lebih efisien menggambar ulang dari satu desain master daripada men-generate setiap pose.

---

## 4. Aset Elemen Budaya Banjar

> Seluruh elemen budaya di bawah **digenerasi AI lalu ditinjau manusia** untuk akurasi & kehormatan (PRD Master §8.4). Elemen yang diragukan akurasinya ditandai untuk koreksi.

### 4.1 Rumah Bubungan Tinggi

- **Deskripsi visual:** Rumah adat Banjar beratap pelana sangat tinggi & curam (ciri khas "bubungan tinggi"), struktur kayu, ornamen ukiran khas. Versi flat vector disederhanakan, hangat.
- **Dipakai di:** Latar/header **Home & Peta Level** (sebagai siluet atau ilustrasi sudut), layar onboarding, elemen "rumah/basis" user.
- **Format:** SVG (siluet/aksen) + WebP (ilustrasi penuh latar). Versi siluet untuk header tipis.

### 4.2 Pasar Terapung + Jukung

- **Deskripsi visual:** Jukung (perahu kayu kecil) berisi dagangan warna-warni di atas sungai, beberapa perahu, suasana pagi pasar terapung. Acil sebagai fokus opsional.
- **Dipakai di:** Latar **tema pasar/transaksi**, ilustrasi pembuka unit terkait, latar layar berbelanja/angka.
- **Format:** WebP (ilustrasi adegan), elemen jukung terpisah sebagai SVG untuk komposisi.

### 4.3 Motif Sasirangan

- **Deskripsi visual:** Pola khas sasirangan (mis. _gigi haruan_, _ombak sinapur karang_ — **perlu validasi nama & bentuk motif**) disederhanakan menjadi pattern vektor halus & seamless.
- **Dipakai di:** **Border kartu, divider, pola latar sangat samar, pembungkus tombol/badge istimewa.** Diterapkan dengan disiplin (§1.5).
- **Format:** SVG pattern (tileable/seamless), beberapa varian motif & ketebalan.
- **Catatan validasi:** nama & bentuk motif spesifik **wajib ditinjau** — sasirangan punya makna kultural; jangan mengarang motif lalu mengklaimnya autentik.

### 4.4 Intan/Berlian Martapura

- **Deskripsi visual:** Intan/berlian bercahaya (rujukan Martapura/Cempaka sebagai sentra intan Kalsel), gaya flat vector dengan kilau sederhana.
- **Dipakai di:** **Ikon mata uang/poin in-game** (gems), reward, item toko (fase lanjut).
- **Format:** SVG (ikon), Lottie kecil (kilau/animasi saat diperoleh).

### 4.5 Bekantan (sebagai elemen, terpisah dari companion)

- **Deskripsi visual:** Selain peran companion (§2.5), bekantan dapat muncul sebagai **ikon dekoratif** ambient (mis. di latar sungai/hutan), digambar konsisten dengan companion.
- **Dipakai di:** Latar ambient, ikon tema "alam/satwa", elemen apresiasi budaya/alam Kalsel.
- **Format:** SVG (ikon), WebP (bila bagian adegan).
- **Catatan:** jaga pemisahan jelas — versi companion (interaktif, Rive) vs versi dekoratif (statis).

### 4.6 Makanan Khas

- **Deskripsi visual:** Ilustrasi flat vector ramah dari **Soto Banjar**, aneka **wadai** (kue tradisional), **Ketupat Kandangan**, dan makanan khas lain. Menggugah selera, sederhana.
- **Dipakai di:** **Ilustrasi kosakata** tema makanan/minuman, kartu soal terkait, badge tema kuliner.
- **Format:** SVG/WebP per item, ukuran konsisten untuk grid kosakata.
- **Catatan validasi:** representasi makanan harus dikenali benar oleh orang Banjar (mis. Soto Banjar dengan ketupat & perkedel, bukan soto generik).

### 4.7 Sungai & Nuansa "Kota Seribu Sungai"

- **Deskripsi visual:** Garis sungai mengalir, riak air sederhana, nuansa Banjarmasin "kota seribu sungai". Menjadi **tulang punggung visual Level Path** (jalur menyusuri sungai — PRD Frontend §2.3).
- **Dipakai di:** **Latar Peta Level** (jalur sungai penghubung node), latar ambient, transisi.
- **Format:** SVG (jalur/path level — penting agar tajam & ringan), WebP (latar ambient).

---

## 5. Aset UI Gamifikasi

### 5.1 Streak (Lentera/Api)

- **Konsep:** Alih-alih api generik, gunakan **lentera/pelita** bernuansa lokal (api hangat di dalam lentera) sebagai simbol "menjaga nyala belajar". Warna api kunyit-marun.
- **State:** menyala (streak aktif hari ini), redup (belum aktif hari ini), padam→menyala (animasi saat streak bertambah), beku (streak freeze aktif — PRD Backend §7.2).
- **Format:** Lottie (nyala berkedip, animasi bertambah), SVG (state statis).

### 5.2 XP Bar

- **Konsep:** Bar progres warna kunyit dengan isian bertekstur halus; angka XP font Baloo 2. Animasi _count-up_ & lebar bar via Motion (PRD Frontend §5.2).
- **Format:** Komponen + Lottie kecil opsional untuk efek "penuh".

### 5.3 Hearts / Nyawa

- **Konsep:** Hati gaya flat membulat (warna marun lembut). State: penuh, kosong (outline), animasi pecah halus saat berkurang, animasi terisi saat refill (PRD Backend §7.3). **Tidak menghukum** — pecahnya lembut, tidak dramatis.
- **Format:** SVG (penuh/kosong), Lottie (pecah & refill).

### 5.4 Level Path (Jalur Sungai)

- **Konsep:** Node lesson menyusuri **jalur sungai** (§4.7). Node `locked` (gembok/redup), `available` (menyala, denyut halus), `completed` (centang + warna hijau). Ornamen tepi: jukung kecil, rumah adat di kejauhan, bekantan companion mengikuti.
- **Format:** SVG (path & node), Rive/Lottie (denyut node available, companion).

### 5.5 Kartu Soal, Tombol Jawaban, Modal Feedback

| Aset                     | Spesifikasi                                                                                                                                                                                                              |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Kartu soal**           | Surface krem, border atas motif sasirangan tipis (§1.5), sudut membulat, ruang untuk `ValidationBadge` & `FlagContentButton` di pojok                                                                                    |
| **Tombol jawaban**       | 4 state (PRD Frontend §3.1): `default` (netral, border tipis), `selected` (highlight kunyit), `correct` (hijau + centang), `wrong` (marun lembut + silang). Sediakan ikon untuk tiap state (bukan hanya warna — a11y §9) |
| **Modal feedback benar** | Sheet hijau lembut, ikon centang, maskot state `happy`, copy penyemangat                                                                                                                                                 |
| **Modal feedback salah** | Sheet marun lembut (tidak agresif), ikon silang, **jawaban benar ditampilkan**, maskot state `encourage`                                                                                                                 |

### 5.6 Badge Status Validasi Konten AI (identitas produk — kritis)

> Ini **bagian identitas Bapandir (AI-first + transparan)**, bukan sekadar elemen teknis (PRD Master §4.3/§7.3b, Frontend §3.2). Diberi perhatian desain setara elemen gamifikasi inti.

| `validation_status` | Ikon        | Label            | Warna                  | Tooltip                                                     |
| ------------------- | ----------- | ---------------- | ---------------------- | ----------------------------------------------------------- |
| `human_validated`   | ✓ (centang) | "Tervalidasi"    | Hijau tenang `#2E8B6F` | "Sudah diperiksa & disetujui validator manusia."            |
| `ai_generated`      | ⚡ (kilat)  | "Perlu ditinjau" | Amber lembut `#D99A2B` | "Dibuat AI, belum diperiksa manusia. Mungkin belum akurat." |
| `flagged`           | ⚑ (bendera) | "Dilaporkan"     | Abu-oranye `#B07A4A`   | "Dilaporkan bermasalah, sedang ditinjau."                   |

- **Desain:** kecil & non-intrusif di pojok kartu, **tidak menutupi** area belajar; detail muncul saat di-tap. Item `ai_generated` dengan `ai_confidence` rendah (<0.5) diberi tekanan visual lebih kuat namun tetap tidak menghalangi alur (PRD Frontend §3.2).
- **Aturan ketat:** **tidak boleh disembunyikan** untuk konten `ai_generated`. Sediakan varian ukuran (sm/md) & label `aria` deskriptif (a11y §9).
- **Format:** SVG ikon set + komponen badge. Animasi transisi `ai_generated → human_validated` (Lottie kecil) saat status berubah live (Realtime — PRD Frontend §7.3).

### 5.7 Layar Naik Level & Badge Pencapaian

- **Layar naik level:** latar perayaan (konfetti sasirangan), maskot `celebrate`, intan/XP berhamburan, copy bangga.
- **Badge pencapaian bertema Banjar** (PRD Backend `achievements`):

| Badge                | Tema visual                | Pemicu (contoh)                 |
| -------------------- | -------------------------- | ------------------------------- |
| **Anak Sungai**      | Bekantan/perahu di sungai  | Streak awal / pelajaran pertama |
| **Juragan Pasar**    | Acil/jukung penuh dagangan | Selesai tema pasar/transaksi    |
| **Penjaga Intan**    | Intan bercahaya            | Kumpulkan XP tertentu           |
| **Konsisten 7 Hari** | Lentera menyala terang     | `streak_7`                      |
| **Sebulan Tekun**    | Mahkota/rumah adat         | `streak_30`                     |

- **Format:** SVG (badge statis di koleksi), Lottie (animasi unlock/toast).

### 5.8 Ikon Kategori Pelajaran

Ikon flat konsisten (satu grid, satu gaya stroke) untuk tema: **salam & sapaan** (tangan melambai), **keluarga** (figur), **angka** (intan kecil bernomor), **makanan** (Soto Banjar), **pasar** (jukung), **arah & tempat** (kompas/sungai), **waktu** (matahari/jam), **ungkapan** (gelembung bicara sasirangan).

- **Format:** SVG icon set, ukuran konsisten (24/32/48px), single-color + varian warna kategori.

### 5.9 Onboarding, Profil, Leaderboard

| Layar           | Aset                                                                                                             |
| --------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Onboarding**  | Ilustrasi sambutan (maskot `welcome` + Rumah Bubungan Tinggi/sungai), ikon pilihan motivasi, indikator carousel  |
| **Profil**      | Frame avatar (motif sasirangan), grid statistik (ikon XP/streak/akurasi), koleksi badge, chart progres sederhana |
| **Leaderboard** | Ikon peringkat (intan emas/perak/perunggu bernuansa lokal), baris peringkat, highlight diri sendiri              |

---

## 6. Spesifikasi Teknis Aset

### 6.1 Format File per Tipe Aset

| Tipe aset                                              | Format                    | Alasan                                                                    |
| ------------------------------------------------------ | ------------------------- | ------------------------------------------------------------------------- |
| Ikon, badge statis, motif/pattern, path level          | **SVG**                   | Tajam di semua ukuran, ringan, dapat diwarnai via CSS                     |
| Animasi maskot interaktif (state machine)              | **Rive (.riv)**           | Interaktif, ringan, state machine (PRD Frontend §10)                      |
| Animasi dekoratif (streak, konfetti, count-up, unlock) | **Lottie (.json)**        | Vektor animasi loop/satu-arah, didukung `react-lottie-player`             |
| Ilustrasi adegan/latar kompleks                        | **WebP**                  | Kompresi superior untuk gambar kaya detail; PNG hanya bila butuh fallback |
| Foto/raster (bila ada, jarang)                         | **WebP** (+ PNG fallback) | Ukuran kecil di mobile                                                    |

### 6.2 Panduan Ukuran & Optimasi (Mobile)

- **Target berat:** ikon SVG < 5KB; ilustrasi WebP < 80KB; Lottie < 60KB; Rive maskot < 100KB (idealnya). Latar besar di-lazy-load (PRD Frontend §5.3, §8.2).
- **SVG:** jalankan **SVGO** (hapus metadata, presisi koordinat dipangkas). Hindari filter/efek mahal.
- **WebP:** quality ~75–82; sediakan `sizes` responsif via `next/image`.
- **Lottie:** kurangi jumlah layer/keyframe; hindari efek raster di dalam Lottie (membengkak); pertimbangkan `lottie-light`.
- **Rive:** gunakan satu artboard per karakter dengan state machine; ekspor minimal.
- **Resolusi raster:** sediakan @1x & @2x bila perlu; utamakan vektor agar bebas DPI.
- **Reduced motion:** sediakan versi statis (poster SVG/WebP) untuk tiap animasi guna menghormati `prefers-reduced-motion` (PRD Frontend §5.2, §9).

### 6.3 Konvensi Penamaan File

Pola: `kategori_subjek_varian_state.ext` — lowercase, `snake_case`, tanpa spasi.

```
Karakter:
  char_galuh_idle.riv
  char_galuh_happy.riv          (atau satu .riv multi-state: char_galuh.riv)
  char_anang.riv
  char_datu.riv
  char_acil.riv
  char_bekantan_companion.riv

Pose statis (poster/fallback):
  char_galuh_idle_static.svg
  char_anang_welcome_static.webp

Elemen budaya:
  culture_rumah_bubungan_silhouette.svg
  culture_pasar_terapung_scene.webp
  culture_jukung.svg
  pattern_sasirangan_border_01.svg
  pattern_sasirangan_seamless_01.svg
  culture_intan.svg
  food_soto_banjar.svg
  food_wadai_01.svg
  bg_sungai_levelpath.svg

UI gamifikasi:
  ui_streak_lentera.json        (Lottie)
  ui_streak_lentera_static.svg
  ui_xpbar.svg
  ui_heart_full.svg / ui_heart_empty.svg
  ui_heart_break.json
  ui_levelnode_locked.svg / _available.svg / _completed.svg
  ui_answer_btn_states.svg
  ui_confetti_levelup.json

Validasi:
  validation_badge_validated.svg
  validation_badge_ai.svg
  validation_badge_flagged.svg
  validation_badge_transition.json

Badge pencapaian:
  badge_anak_sungai.svg / badge_anak_sungai_unlock.json
  badge_juragan_pasar.svg
  badge_penjaga_intan.svg

Ikon kategori:
  icon_cat_salam.svg
  icon_cat_keluarga.svg
  icon_cat_angka.svg
  icon_cat_makanan.svg
  icon_cat_pasar.svg
```

> Aset disimpan di `public/animations/` (Rive/Lottie) & `public/icons/` (SVG) sesuai struktur folder PRD Frontend §1.2; ilustrasi besar bisa via Storage Supabase (bucket `illustrations`/`animations`, PRD Backend §5).

### 6.4 Panduan Ekspor AI/Desain → Format Web

```
DESAIN STATIS (AI → web):
  1. Generate (AI image gen) → PNG/transparan resolusi tinggi
  2. Tinjauan budaya manusia → revisi/regenerate bila perlu
  3. Vektorisasi (trace manual di Illustrator/Figma) → SVG bersih
  4. SVGO → optimasi
  5. Untuk ilustrasi raster yang tetap raster → ekspor WebP (quality ~80)

ANIMASI RIVE (maskot):
  1. Import part vektor ke Rive editor
  2. Rig + buat state + State Machine + inputs/triggers
  3. Beri nama state & input SESUAI kontrak useMascotState
     (idle, welcome, happy, encourage, talking, thinking, celebrate, sleepy)
  4. Ekspor .riv → letakkan di public/animations/
  5. Sediakan poster statis SVG/WebP untuk fallback & reduced-motion

ANIMASI LOTTIE (dekoratif):
  1. Animasi di After Effects
  2. Ekspor via Bodymovin → .json
  3. Optimasi (hapus aset raster internal, kurangi precision)
  4. Uji di react-lottie-player; sediakan poster statis
```

> **Penjaminan konsistensi karakter** (tantangan AI): tetapkan **satu desain master** per karakter sebagai sumber kebenaran; semua pose & state diturunkan/digambar ulang darinya pada tahap cleanup manusia (§3.4).

---

## 7. Checklist Aset Lengkap

### 7.1 Karakter (Rive — maskot)

- [ ] Galuh — desain master (AI + cleanup, tinjau budaya)
- [ ] Galuh — set state: idle, welcome, happy, encourage, talking, thinking, celebrate, sleepy
- [ ] Galuh — poster statis (fallback/reduced-motion)
- [ ] Anang — desain master (AI + cleanup, tinjau budaya)
- [ ] Anang — set state (8 state seperti Galuh)
- [ ] Anang — poster statis
- [ ] Datu/Kai — desain master + state: idle, talking, welcome
- [ ] Datu/Kai — poster statis
- [ ] Acil — desain master + state: idle, talking, happy
- [ ] Acil — poster statis
- [ ] Bekantan companion — desain master + state: idle, happy, sleepy + reaksi streak
- [ ] Bekantan companion — poster statis

### 7.2 Elemen Budaya (SVG/WebP)

- [ ] Rumah Bubungan Tinggi — siluet (SVG) + ilustrasi penuh (WebP)
- [ ] Pasar terapung — adegan (WebP)
- [ ] Jukung — elemen terpisah (SVG)
- [ ] Motif sasirangan — border (≥2 varian, SVG) — **tinjau nama/bentuk motif**
- [ ] Motif sasirangan — seamless pattern (≥2 varian, SVG)
- [ ] Intan/berlian Martapura (SVG) + kilau (Lottie)
- [ ] Bekantan dekoratif (SVG, terpisah dari companion)
- [ ] Makanan: Soto Banjar, ≥3 wadai, Ketupat Kandangan (SVG/WebP) — **tinjau akurasi**
- [ ] Sungai / level path background (SVG) + ambient (WebP)

### 7.3 UI Gamifikasi

- [ ] Streak lentera — Lottie (nyala/bertambah) + SVG state (nyala/redup/beku)
- [ ] XP bar — komponen + Lottie "penuh"
- [ ] Hearts — SVG (full/empty) + Lottie (pecah/refill)
- [ ] Level node — SVG: locked / available / completed + denyut (Rive/Lottie)
- [ ] Kartu soal — template (ruang badge validasi + flag)
- [ ] Tombol jawaban — 4 state + ikon (default/selected/correct/wrong)
- [ ] Modal feedback benar (hijau) + ikon
- [ ] Modal feedback salah (marun lembut) + ikon
- [ ] Layar naik level — latar + konfetti (Lottie)

### 7.4 Badge Status Validasi (identitas produk)

- [ ] Badge `human_validated` (✓ hijau) SVG
- [ ] Badge `ai_generated` (⚡ amber) SVG + varian confidence rendah
- [ ] Badge `flagged` (⚑ abu-oranye) SVG
- [ ] Animasi transisi `ai_generated → human_validated` (Lottie)
- [ ] Ikon `FlagContentButton`

### 7.5 Badge Pencapaian

- [ ] Anak Sungai (SVG + unlock Lottie)
- [ ] Juragan Pasar (SVG)
- [ ] Penjaga Intan (SVG)
- [ ] Konsisten 7 Hari (SVG)
- [ ] Sebulan Tekun (SVG)

### 7.6 Ikon Kategori Pelajaran (SVG set, satu gaya)

- [ ] Salam & sapaan
- [ ] Keluarga
- [ ] Angka
- [ ] Makanan & minuman
- [ ] Pasar & berbelanja
- [ ] Arah & tempat
- [ ] Waktu
- [ ] Ungkapan & peribahasa

### 7.7 Layar Onboarding / Profil / Leaderboard

- [ ] Ilustrasi sambutan onboarding (maskot + budaya)
- [ ] Ikon pilihan motivasi (set)
- [ ] Indikator carousel
- [ ] Frame avatar (motif sasirangan)
- [ ] Ikon statistik profil (XP/streak/akurasi)
- [ ] Ikon peringkat leaderboard (emas/perak/perunggu lokal)

### 7.8 Sistem & Fondasi

- [ ] Token warna final (CSS vars §1.2) selaras `tailwind.config.ts`
- [ ] Font di-self-host (woff2, subset Latin): Baloo 2, Plus Jakarta Sans
- [ ] Poster statis untuk SETIAP animasi (reduced-motion)
- [ ] Pipeline SVGO + WebP encoding terdokumentasi
- [ ] Tinjauan budaya manusia tercatat per aset (akurasi & kehormatan)

---

## 8. Lampiran

### 8.1 Keputusan yang Diturunkan dari PRD Master & Turunan

- **Aset visual full AI-generated**, **wajib lolos tinjauan budaya manusia** sebelum dipakai (PRD Master §8.4).
- **Animasi bukan AI end-to-end:** AI hanya desain statis; rigging/animasi manusia via Rive/AE (§3.4).
- **`ValidationBadge` adalah elemen identitas produk**, tidak boleh disembunyikan untuk konten `ai_generated` (§5.6, PRD Frontend §3.2).
- **Dialek = label metadata** yang ditampilkan, bukan pemisah jalur belajar — tidak ada aset visual yang memisahkan dialek (PRD Master §7).
- **Reduced-motion:** setiap animasi punya poster statis (PRD Frontend §9).

### 8.2 Diserahkan ke PRD Lain

- Implementasi komponen (`MascotPlayer`, `ValidationBadge`, dll.), state management animasi, integrasi `react-lottie-player`/Rive → **PRD Frontend**.
- Skema penyimpanan aset (Storage bucket, `audio_assets`, signed URL), status validasi data → **PRD Backend & Database**.
- Prompt & kontrol kualitas **konten teks/TTS** AI → **PRD Backend §10** (dokumen ini hanya menangani prompt **aset visual**).

### 8.3 Catatan Akurasi Budaya (Penegasan)

Setiap kosakata/istilah Banjar yang muncul dalam dokumen ini (Galuh, Anang, Acil, laung, tanggui, jukung, sasirangan, wadai) bersifat **rujukan kerja** dan **wajib divalidasi** oleh penutur/ahli budaya Banjar. Nama motif sasirangan spesifik, detail pakaian adat, dan representasi makanan khas adalah area paling rawan keliru — **prioritaskan tinjauan manusia** sebelum aset final dipakai, sejalan dengan prinsip anti-halusinasi PRD Master.

### 8.4 Changelog

| Versi | Tanggal    | Perubahan                                                                                                                                                                                                                                                                                                                    |
| ----- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1.0  | 2026-05-29 | Draft awal PRD Aset Desain Bapandir, selaras PRD Master v1.1 (AI-first), PRD Frontend v1.0 & PRD Backend v1.0: art direction & palet sasirangan, tipografi, 5 karakter + prompt AI, set animasi & pipeline realistis (keterbatasan AI), elemen budaya, UI gamifikasi & badge validasi, spesifikasi teknis, checklist lengkap |

---

_Dokumen ini adalah PRD turunan di bawah PRD Master Bapandir. Untuk konflik prinsip/arah, PRD Master menang; untuk detail aset visual, dokumen ini menang. Prinsip non-negotiable: **akurasi & kehormatan budaya Banjar** (aset AI wajib ditinjau manusia) dan **transparansi status validasi** sebagai bagian identitas produk._
