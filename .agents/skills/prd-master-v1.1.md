---
name: prd-master
description: >
  Muat saat mengerjakan keputusan arah produk, prinsip gamifikasi (XP/streak/hearts/badge),
  strategi kurikulum & akurasi bahasa Banjar, atau scope fitur yang membutuhkan otoritas tertinggi.
  Relevan untuk semua task di mana konflik prinsip antar-PRD perlu diselesaikan.
  Contoh task: F1-04 (seeding tema), F1-22 (ValidationBadge), F1-23 (FlagContent).
---

# PRD Master — Bapandir

> **Belajar bahasa Banjar dengan cara yang menyenangkan, simpel, dan akurat secara budaya.**

| Atribut                    | Keterangan                                                                                                       |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Nama Produk**            | Bapandir (bahasa Banjar: _bercakap / berbicara_)                                                                 |
| **Jenis**                  | Web app, mobile-first (PWA-ready)                                                                                |
| **Status Dokumen**         | Draft v1.1 — Master PRD (AI-first)                                                                               |
| **Tipe Dokumen**           | PRD tingkat tertinggi (payung / indeks)                                                                          |
| **Pemilik**                | Product Manager                                                                                                  |
| **Tech Stack**             | Next.js · Tailwind CSS · Motion · Lottie/Rive · Supabase (PostgreSQL/Auth/Realtime) · Google Gen AI SDK (Gemini) |
| **Bahasa Sumber → Target** | Indonesia → Banjar (Kalimantan Selatan)                                                                          |
| **Filosofi Pengembangan**  | **AI-first** (konten, audio/TTS, animasi, ilustrasi digenerasi AI; manusia memvalidasi secara bertahap)          |
| **Audiens Dokumen**        | Tim produk, desain, frontend, backend, validator bahasa, stakeholder                                             |

> **Catatan akurasi bahasa (WAJIB DIBACA):** Bahasa Banjar adalah _low-resource language_ dan AI rawan menghalusinasi terjemahan/ejaan. Produk ini mengadopsi pendekatan **AI-first**: kosakata, kalimat, audio (TTS), animasi, dan ilustrasi **digenerasi oleh AI**, lalu **divalidasi manusia secara bertahap (validate-as-you-go)**. Konsekuensinya, sebagian konten yang tayang mungkin **belum tervalidasi**; produk wajib menampilkan **status validasi secara transparan** kepada pengguna (lihat §7) dan menyediakan **mekanisme koreksi terbuka** ala Wikipedia. Setiap kosakata Banjar yang muncul dalam dokumen ini bersifat **ilustratif** dan belum tentu akurat.

---

## Daftar Isi

1. [Ringkasan Eksekutif](#1-ringkasan-eksekutif)
2. [Visi, Misi & Masalah](#2-visi-misi--masalah)
3. [Target Pengguna](#3-target-pengguna)
4. [Tujuan & Metrik Keberhasilan](#4-tujuan--metrik-keberhasilan)
5. [Scope Produk](#5-scope-produk)
6. [Konsep Gamifikasi](#6-konsep-gamifikasi)
7. [Konsep Konten, Kurikulum & Strategi Akurasi Bahasa](#7-konsep-konten-kurikulum--strategi-akurasi-bahasa)
8. [Identitas Budaya & Merek](#8-identitas-budaya--merek)
9. [Roadmap & Fase](#9-roadmap--fase)
10. [Arsitektur Tingkat Tinggi](#10-arsitektur-tingkat-tinggi)
11. [Peta Dokumen (PRD Turunan)](#11-peta-dokumen-prd-turunan)
12. [Risiko & Mitigasi](#12-risiko--mitigasi)
13. [Asumsi & Batasan](#13-asumsi--batasan)
14. [Lampiran](#14-lampiran)

---

## 1. Ringkasan Eksekutif

**Bapandir** adalah web app pembelajaran bahasa Banjar bergaya Duolingo yang dirancang mobile-first untuk membantu siapa pun — terutama generasi muda Banjar dan perantau — belajar bahasa Banjar dari bahasa Indonesia melalui pengalaman bermain yang ringan, terstruktur, dan menyenangkan. Produk ini memadukan gamifikasi bertingkat (XP, streak, hearts, level path, badge) dengan identitas visual khas budaya Banjar (maskot anak berpakaian adat sasirangan dan laung, ornamen Rumah Bubungan Tinggi, pasar terapung, intan, hingga bekantan). Bapandir dikembangkan dengan filosofi **AI-first**: kosakata, kalimat, audio (TTS), animasi, dan ilustrasi seluruhnya digenerasi oleh AI (Gemini) agar konten dapat tumbuh cepat dan kaya, lalu **divalidasi manusia secara bertahap** seiring waktu. Untuk menjaga kepercayaan pengguna terhadap _low-resource language_ yang rawan halusinasi ini, produk menampilkan **status validasi secara transparan** dan membuka **validasi komunitas terbuka ala Wikipedia**. Tujuan akhirnya bukan sekadar aplikasi belajar, melainkan kontribusi nyata bagi **pelestarian bahasa daerah** yang terancam memudar.

---

## 2. Visi, Misi & Masalah

### 2.1 Visi

Menjadikan bahasa Banjar hidup dan relevan bagi generasi digital — sebuah bahasa yang **dipelajari karena bangga, bukan dilupakan karena malu**.

### 2.2 Misi

- Menyediakan jalur belajar bahasa Banjar yang **terstruktur, akurat, dan menyenangkan** untuk pemula.
- Menjaga **integritas budaya & linguistik** Banjar melalui validasi manusia yang berjalan terus-menerus.
- Membangun **kebiasaan belajar harian** melalui gamifikasi yang sehat (memotivasi, tidak adiktif berlebihan).
- Menciptakan **arsip digital hidup** dari kosakata dan ungkapan Banjar yang terus tumbuh dan disempurnakan secara komunitas.

### 2.3 Masalah yang Dipecahkan

| Masalah                                          | Dampak saat ini                                        |
| ------------------------------------------------ | ------------------------------------------------------ |
| Sumber belajar Banjar langka & tidak terstruktur | Pemula tidak tahu harus mulai dari mana                |
| Transmisi antar-generasi melemah                 | Anak muda Banjar makin jarang menggunakan bahasa ibu   |
| Tidak ada produk digital modern untuk Banjar     | Belajar terasa kuno, tidak menarik bagi pengguna gawai |
| Konten Banjar di internet rawan keliru           | Risiko menyebarkan terjemahan/ejaan yang salah         |
| Tidak ada TTS Banjar siap pakai                  | Pelafalan sulit dipelajari mandiri tanpa contoh audio  |

### 2.4 Mengapa Ini Penting

Bahasa adalah wadah identitas, sejarah, dan cara berpikir suatu masyarakat. Banjar termasuk bahasa daerah dengan tekanan pergeseran ke bahasa Indonesia dan bahasa global. Ketika sebuah bahasa berhenti diwariskan, yang hilang bukan hanya kata, tetapi juga **pengetahuan budaya, kearifan lokal, dan rasa kepemilikan komunitas**. Bapandir hadir sebagai jembatan: membuat pelestarian terasa seperti bermain, bukan beban.

---

## 3. Target Pengguna

### 3.1 Segmen Utama

1. **Generasi muda Banjar** (di kampung halaman maupun perantauan) yang ingin menyambung kembali dengan akar bahasanya.
2. **Perantau & diaspora** yang ingin tetap terhubung dengan keluarga/budaya.
3. **Pendatang & pasangan lintas budaya** yang tinggal/menikah di Kalimantan Selatan.
4. **Pegiat budaya, pelajar, dan pendidik** yang membutuhkan referensi terstruktur.

### 3.2 Persona Detail

| Atribut                     | **Riza** (Reconnector)                                    | **Sari** (Perantau)                    | **Budi** (Pendatang)                      |
| --------------------------- | --------------------------------------------------------- | -------------------------------------- | ----------------------------------------- |
| **Usia**                    | 17–24                                                     | 25–35                                  | 28–45                                     |
| **Profil**                  | Anak muda Banjarmasin, paham pasif tapi tak fasih aktif   | Bekerja di Jawa, rindu kampung halaman | Pindah kerja ke Banjarbaru, ingin berbaur |
| **Motivasi**                | Bangga identitas, ingin lancar ngobrol dengan kakek-nenek | Nostalgia & menjaga ikatan keluarga    | Adaptasi sosial & sopan santun lokal      |
| **Level awal**              | Pemula–menengah (pasif)                                   | Pemula (lupa banyak)                   | Pemula total                              |
| **Perangkat**               | Smartphone Android, kuota terbatas                        | Smartphone, sesi singkat di sela kerja | Smartphone + laptop kantor                |
| **Hambatan**                | Malu salah, tak ada teman latihan                         | Waktu terbatas, mudah hilang motivasi  | Tidak punya fondasi sama sekali           |
| **Kebutuhan dari Bapandir** | Latihan ringan harian, audio pelafalan                    | Sesi pendek + streak penyemangat       | Kurikulum dari nol, konteks budaya        |

### 3.3 Karakteristik Lintas-Persona

- **Mobile-first** dominan; sesi belajar pendek (3–7 menit).
- Sensitif terhadap **akurasi** — pengguna Banjar asli akan langsung menyadari kesalahan.
- Termotivasi oleh **kebanggaan budaya**, bukan sekadar sertifikat.

---

## 4. Tujuan & Metrik Keberhasilan

### 4.1 North Star Metric

> **Jumlah pengguna aktif yang menyelesaikan ≥1 pelajaran per hari (Daily Active Learners).**
> Metrik ini menyatukan engagement, kebiasaan belajar, dan nilai inti produk (orang benar-benar belajar).

### 4.2 KPI Utama

| Kategori            | Metrik                                                | Target indikatif (pasca-MVP)           |
| ------------------- | ----------------------------------------------------- | -------------------------------------- |
| **Akuisisi**        | New sign-ups / minggu                                 | Tren naik berkelanjutan                |
| **Aktivasi**        | % pengguna baru menyelesaikan pelajaran pertama       | ≥ 60%                                  |
| **Engagement**      | Daily Active Learners (North Star)                    | Pertumbuhan WoW positif                |
| **Engagement**      | Rata-rata pelajaran selesai / pengguna aktif / minggu | ≥ 5                                    |
| **Retensi**         | D1 / D7 / D30 retention                               | D1 ≥ 40%, D7 ≥ 20%, D30 ≥ 10%          |
| **Habit**           | % pengguna dengan streak ≥ 7 hari                     | ≥ 15% dari aktif                       |
| **Efikasi belajar** | Akurasi jawaban & progres melewati level              | Dipantau per unit                      |
| **Cakupan konten**  | Jumlah item kosakata/kalimat tersedia                 | Tumbuh cepat (keunggulan AI-first)     |
| **Kualitas konten** | % konten berstatus `validated` (manusia)              | Tren naik dari waktu ke waktu          |
| **Kualitas konten** | Laporan kesalahan bahasa / 1.000 item                 | Tren menurun                           |
| **Komunitas**       | Jumlah kontribusi validasi terbuka / bulan            | Tumbuh (pasca peluncuran ruang publik) |
| **Kepuasan**        | CSAT / rating store-equivalent                        | ≥ 4.3 / 5                              |

### 4.3 Guardrail Metrics (jangan dikorbankan demi engagement)

- **Transparansi status validasi**: konten yang belum tervalidasi harus selalu ditandai jelas; pengguna tidak boleh menyangka konten `unvalidated` sudah pasti benar.
- **Tingkat laporan kesalahan yang tak tertangani** dijaga rendah; backlog validasi tidak boleh menumpuk tanpa batas.
- **Sinyal kelelahan/kecanduan** (sesi maraton tak sehat) dipantau; gamifikasi dirancang memotivasi, bukan eksploitatif.

---

## 5. Scope Produk

### 5.1 Fitur Utama (Lengkap)

| #   | Fitur                                | Deskripsi singkat                                                            | Prioritas     |
| --- | ------------------------------------ | ---------------------------------------------------------------------------- | ------------- |
| F1  | **Onboarding & tujuan belajar**      | Sambutan, pemilihan motivasi, penjelasan singkat                             | MVP           |
| F2  | **Autentikasi**                      | Sign up/in via Supabase Auth (email + opsi sosial)                           | MVP           |
| F3  | **Level Path / Peta Belajar**        | Jalur belajar visual bertema budaya Banjar, urut & terkunci                  | MVP           |
| F4  | **Pelajaran interaktif**             | Tipe soal: pilihan ganda, pasangkan, susun kata, dengar-pilih, isi rumpang   | MVP           |
| F5  | **Audio pelafalan (AI TTS)**         | Pemutaran audio Banjar yang digenerasi AI per kosakata/kalimat               | MVP           |
| F6  | **Sistem XP**                        | Poin pengalaman per pelajaran/jawaban benar                                  | MVP           |
| F7  | **Streak harian**                    | Penghitung hari belajar berturut-turut                                       | MVP           |
| F8  | **Hearts / nyawa**                   | Batas kesalahan per sesi, mekanik pemulihan                                  | MVP           |
| F9  | **Badge & pencapaian**               | Lencana bertema budaya atas milestone                                        | Fase 2        |
| F10 | **Profil & progres**                 | Statistik belajar, riwayat, koleksi badge                                    | MVP (ringkas) |
| F11 | **Maskot & feedback animasi**        | Reaksi maskot (Lottie/Rive) untuk motivasi                                   | MVP (dasar)   |
| F12 | **Catatan budaya**                   | Konteks budaya singkat menyertai kosakata                                    | Fase 2        |
| F13 | **Personalisasi belajar (AI)**       | Saran review/urutan berbasis performa (Gemini)                               | Fase 3        |
| F14 | **Leaderboard / sosial**             | Papan peringkat liga, teman                                                  | Fase 3        |
| F15 | **Notifikasi pengingat**             | Pengingat streak (push/web)                                                  | Fase 2        |
| F16 | **Mode latihan/ulang**               | Sesi penguatan kosakata lemah                                                | Fase 2        |
| F17 | **Indikator status validasi**        | Penanda visual `validated` / `unvalidated` pada konten                       | MVP           |
| F18 | **Lapor kesalahan konten**           | Tombol bagi pengguna untuk menandai konten keliru                            | MVP (ringkas) |
| F19 | **Ruang validasi komunitas terbuka** | Space publik ala Wikipedia untuk audiens Banjar membantu memvalidasi/koreksi | Fase 2        |

### 5.2 Non-Goals (TIDAK dibangun dulu)

| Yang TIDAK dilakukan                                   | Alasan                                                                                                                            |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| Native app iOS/Android terpisah                        | Web mobile-first/PWA cukup untuk validasi awal                                                                                    |
| Rekaman audio penutur asli (untuk MVP)                 | Pendekatan AI-first; audio Banjar digenerasi AI (TTS), validasi menyusul                                                          |
| Pembelajaran dua arah (Banjar → bahasa lain selain ID) | Fokuskan satu arah dulu                                                                                                           |
| Fitur sosial kompleks (chat, forum)                    | Bukan inti nilai MVP; tambah beban moderasi                                                                                       |
| Monetisasi/berlangganan                                | MVP **full free**; monetisasi (in-app items, dll.) baru di fase lanjut                                                            |
| Pembedaan/penanganan dialek Banjar secara mendalam     | MVP fokus ke **kosakata kebahasaan**, bukan dialek; semua data tetap diberi **label dialek** namun tidak dipisah jalur belajarnya |
| Tata bahasa tingkat lanjut                             | Mulai dari kosakata & frasa fungsional                                                                                            |

---

## 6. Konsep Gamifikasi

Gamifikasi Bapandir bertujuan **membentuk kebiasaan belajar yang sehat**, bukan memaksimalkan waktu layar. Berikut konsep tingkat tinggi (parameter teknis & angka final diatur di PRD Frontend & Backend).

- **XP (Experience Points):** mata uang progres yang diperoleh dari menyelesaikan pelajaran dan menjawab benar. XP mendorong rasa kemajuan dan dapat memberi makan leaderboard/liga (fase lanjut).
- **Streak:** penghitung hari berturut-turut belajar. Memberi rasa konsistensi; perlu dirancang **memaafkan** (mis. ada mekanisme pelindung streak) agar tidak menimbulkan stres berlebihan.
- **Hearts / Nyawa:** membatasi jumlah kesalahan per sesi untuk mendorong ketelitian. Harus tetap **ramah pemula** — kehabisan hearts adalah jeda belajar, bukan hukuman menyakitkan.
- **Level Path:** kurikulum disajikan sebagai **jalur visual** bertema budaya (mis. perjalanan menyusuri pasar terapung). Unit terbuka secara berurutan untuk memberi struktur dan rasa pencapaian.
- **Badge & Pencapaian:** lencana bertema budaya Banjar atas milestone (streak, penyelesaian tema, dll.) sebagai pengakuan, bukan tekanan.

**Prinsip desain gamifikasi:**

1. Memotivasi tanpa eksploitatif (hindari pola gelap/_dark patterns_).
2. Setiap elemen gamifikasi tunduk pada tujuan belajar — bukan sebaliknya.
3. Kemenangan kecil sering & terasa, kegagalan terasa aman.

---

## 7. Konsep Konten, Kurikulum & Strategi Akurasi Bahasa

### 7.1 Struktur Kurikulum

Pembelajaran disusun dari **tema fungsional** sehari-hari, dari yang paling sering dipakai ke yang lebih kompleks:

| Tahap    | Contoh tema                                   | Fokus                         |
| -------- | --------------------------------------------- | ----------------------------- |
| Dasar    | Salam & sapaan, perkenalan diri               | Frasa sosial paling sering    |
| Dasar    | Keluarga, angka                               | Kosakata inti                 |
| Menengah | Pasar & berbelanja, makanan & minuman         | Konteks transaksi sehari-hari |
| Menengah | Arah & tempat, waktu                          | Navigasi & rutinitas          |
| Lanjut   | Ungkapan & peribahasa, percakapan situasional | Kefasihan & nuansa budaya     |

> ℹ️ **Fokus MVP: kosakata kebahasaan, bukan dialek.** Untuk mempercepat rilis, MVP tidak memisahkan jalur belajar per dialek. Seluruh data tetap menyimpan **label dialek** (mis. "Banjar Hulu" / "Banjar Kuala") sebagai metadata, tetapi disajikan dalam satu kumpulan kosakata. Penanganan dialek yang lebih dalam ditunda ke fase lanjut.

### 7.2 Pendekatan Tingkat Kesulitan

- **Spaced repetition** ringan: kosakata lama muncul kembali di pelajaran berikutnya.
- **Scaffolding:** kenalkan kata baru → latih pengenalan → latih produksi.
- **Sesi pendek** (3–7 menit) agar cocok untuk kebiasaan harian.
- Tipe soal divariasikan untuk menjaga keterlibatan dan menguji modalitas berbeda (baca, dengar, susun).

### 7.3 Strategi Akurasi Bahasa — Pendekatan AI-First (PRIORITAS #1)

Bapandir mengadopsi **AI-first + validasi bertahap**. Tujuannya: konten tumbuh cepat dan kaya, sambil kualitas terus naik dari waktu ke waktu lewat validasi manusia dan komunitas.

**a. AI sebagai generator konten utama.**
Kosakata, terjemahan, contoh kalimat, dan ejaan Banjar **digenerasi oleh AI (Gemini)** dan diperbarui berkala agar dataset selalu tumbuh. Ini adalah pembalikan sadar dari model "dataset terkurasi dulu" demi kecepatan dan kekayaan konten.

**b. Tayangkan semua data, tandai statusnya.**
Berbeda dari model konservatif, **seluruh data ditayangkan langsung** ke aplikasi (termasuk yang belum divalidasi) agar kosakata terlihat kaya sejak awal. **Syarat mutlak:** setiap item membawa **status validasi** yang **ditampilkan transparan** ke pengguna:

- `unvalidated` / `ai_generated` — hasil AI, belum diperiksa manusia (ditandai jelas, mis. ikon "perlu ditinjau").
- `human_validated` — sudah diperiksa & disetujui validator.
- `flagged` — dilaporkan bermasalah, menunggu peninjauan.

**c. Validasi manusia berjalan terus (validate-as-you-go).**
Peran manusia adalah **memvalidasi**, bukan menyusun dari nol. Validasi dilakukan **sedikit demi sedikit** seiring waktu, item per item, memprioritaskan konten yang paling sering muncul/dipakai.

**d. Audio & TTS Banjar full AI.**
Seluruh audio — pelafalan kosakata, kalimat, sambutan pembuka aplikasi, suara penerjemah, dan elemen audio fitur lain — **digenerasi AI (TTS)**. Tidak ada rekaman penutur asli di MVP. Risiko pelafalan keliru diterima sebagai konsekuensi AI-first dan ditangani lewat validasi/koreksi bertahap.

**e. Fokus kosakata, dialek sebagai label.**
MVP fokus pada **kosakata kebahasaan**, bukan pemisahan dialek. Data menyimpan **label dialek** sebagai metadata sehingga di masa depan dapat disaring/dipisah, tanpa menghambat rilis cepat sekarang.

**f. Validasi komunitas terbuka (ala Wikipedia).**
Selain validator internal, Bapandir akan membuka **ruang publik** tempat audiens asli Banjar dapat ikut memvalidasi dan mengoreksi konten secara terbuka. Kontribusi komunitas masuk ke alur peninjauan dan dapat menaikkan status item menjadi `human_validated`.

**g. Tata kelola validasi.**

- **Validator akhir (otoritas tertinggi):** pemilik produk.
- **Lapis komunitas:** ruang validasi terbuka (Fase 2) sebagai sumber bantuan & koreksi skala besar.
- **Kanal lapor kesalahan** tersedia sejak MVP agar pengguna dapat menandai konten keliru (`flagged`).

---

## 8. Identitas Budaya & Merek

### 8.1 Prinsip

Budaya Banjar diwujudkan dengan **hormat dan akurat**, bukan sebagai dekorasi dangkal atau stereotip. Seluruh animasi dan ilustrasi **digenerasi oleh AI** (sejalan dengan filosofi AI-first), namun tetap **harus merepresentasikan elemen budaya Banjar secara layak** — bukan visual generik. Aset AI ditinjau manusia untuk memastikan representasi budaya tidak keliru atau menyinggung.

### 8.2 Elemen Visual Khas

- **Maskot:** anak-anak berpakaian adat — kain **sasirangan** dan **laung** (ikat kepala) — sebagai pemandu yang ramah dan membanggakan.
- **Ornamen & latar:** **Rumah Bubungan Tinggi**, **pasar terapung**, **motif sasirangan**, **intan** (simbol Martapura/Cempaka), **bekantan** (satwa endemik ikonik).
- **Palet & tone:** simpel, clean, modern — namun berciri khas Banjar (warna & motif yang merujuk sasirangan), agar tidak generik.

### 8.3 Tone Merek

- **Hangat, membumi, membanggakan.** Mengajak, bukan menggurui.
- Bahasa antarmuka utama: **Indonesia**, dengan sentuhan istilah Banjar (ditandai bila belum tervalidasi).

### 8.4 Pagar Pengaman Representasi

- Animasi & ilustrasi **digenerasi AI**, namun **wajib lolos tinjauan manusia** sebelum dipakai untuk elemen budaya spesifik (pakaian adat, ornamen, simbol).
- Hindari karikatur etnis & klise; AI diarahkan via prompt yang menekankan akurasi budaya Banjar.
- Konten visual yang dinilai keliru/menyinggung diperbaiki (regenerate) atau diganti.

---

## 9. Roadmap & Fase

### 9.1 MVP — "Rilis cepat, kaya konten, transparan" 🚀

**Tujuan:** rilis secepat mungkin untuk membuktikan orang mau & bisa belajar Banjar lewat Bapandir, dengan konten yang kaya (AI-generated) dan status validasi yang transparan.

Cakupan MVP:

- Onboarding ringkas + Auth (Supabase).
- 1 jalur belajar berisi **minimal 2 tema** (mis. salam & keluarga) — sengaja minimal demi kecepatan rilis.
- Tipe soal inti + **audio Banjar AI (TTS)**.
- Gamifikasi inti: **XP, streak, hearts**.
- Profil/progres ringkas + maskot (animasi AI) dengan feedback dasar.
- **Indikator status validasi** + **tombol lapor kesalahan** pada konten.
- Pipeline generasi konten AI + penyimpanan status validasi.
- **Full free**, tanpa monetisasi.

**Kriteria lulus MVP:** alur belajar 2 tema berjalan lancar; status validasi tampil transparan; alur lapor kesalahan berfungsi; aktivasi pelajaran pertama sehat.

### 9.2 Fase 2 — "Kebiasaan, kedalaman & komunitas"

- Badge & pencapaian, catatan budaya, notifikasi pengingat, mode latihan/ulang.
- **Ruang validasi komunitas terbuka (ala Wikipedia)** untuk audiens asli Banjar.
- Perluasan tema (pasar, makanan, arah/waktu) — konten AI terus bertambah & divalidasi bertahap.

### 9.3 Fase 3 — "Sosial, personalisasi & monetisasi"

- Leaderboard/liga & elemen sosial ringan.
- Personalisasi belajar berbantuan AI (Gemini).
- **Monetisasi**: in-app items dan model lain yang dikembangkan lebih lanjut.
- Eksplorasi penanganan dialek yang lebih dalam (memanfaatkan label dialek yang sudah tersimpan).

> Validasi berjalan **terus-menerus di semua fase** (validate-as-you-go); kualitas konten naik seiring waktu tanpa menghambat rilis.

---

## 10. Arsitektur Tingkat Tinggi

Gambaran high-level keterhubungan komponen (detail di PRD turunan):

```
┌─────────────────────────────────────────────────────────────┐
│                        PENGGUNA (mobile-first)                │
└───────────────────────────────┬───────────────────────────────┘
                                │
                ┌───────────────▼────────────────┐
                │   FRONTEND (Next.js + Tailwind) │
                │   • UI/UX, Level Path, Pelajaran│
                │   • Motion + Lottie/Rive (maskot)│
                │   • Pemutar audio TTS AI         │
                │   • Indikator status validasi    │
                └───────┬─────────────────┬────────┘
                        │                 │
          (data & auth) │                 │ (aset: ilustrasi & animasi
                        │                 │  AI-generated, audio TTS AI)
                ┌───────▼────────┐   ┌────▼─────────────────────────┐
                │   SUPABASE     │   │   ASET DESAIN & MEDIA (AI)    │
                │ • PostgreSQL   │   │ • Ilustrasi/maskot (AI→Lottie/Rive)│
                │ • Auth         │   │ • Audio Banjar (AI TTS)        │
                │ • Realtime     │   │ • Ikon, motif, token visual    │
                │ • Storage      │   └───────────────────────────────┘
                └───┬────────▲───┘
                    │        │
   (semua data tayang,       │ (status: ai_generated /
    dengan status validasi)  │  human_validated / flagged)
                    │        │
        ┌───────────▼────────┴──────────┐
        │  GOOGLE GEN AI SDK (Gemini)    │
        │  • Generator kosakata/kalimat  │
        │  • TTS audio Banjar            │
        │  • Generator animasi/ilustrasi │
        │  • Personalisasi (fase lanjut) │
        └───────────────┬────────────────┘
                        │
        ┌───────────────▼────────────────┐
        │  VALIDASI BERTAHAP (manusia)    │
        │  • Validator akhir: pemilik     │
        │  • Komunitas terbuka (Fase 2)   │
        │  • Lapor kesalahan pengguna     │
        └─────────────────────────────────┘
```

**Prinsip keterhubungan:**

- **Frontend** menampilkan **semua konten** beserta **status validasinya** secara transparan; tidak menyaring berdasarkan validasi.
- **Backend/Supabase** menyimpan kurikulum, progres pengguna, XP/streak/hearts, **status validasi tiap item**, dan label dialek.
- **AI (Gemini)** adalah **generator utama** konten, audio (TTS), dan aset visual; berjalan terutama saat produksi/pembaruan konten (bukan tiap permintaan pengguna) demi efisiensi biaya.
- **Validasi manusia** berjalan **paralel & berkelanjutan**, menaikkan status item dari `ai_generated` → `human_validated`.

---

## 11. Peta Dokumen (PRD Turunan)

Dokumen ini (**PRD Master**) adalah payung. Detail implementasi dipecah ke tiga PRD turunan:

| Dokumen                    | File                      | Cakupan                                                                                                                                                                                                                                                                                                        | Tidak mencakup                                         |
| -------------------------- | ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| **PRD Aset Desain**        | `prd-aset-desain.md`      | Sistem visual & merek: maskot, ilustrasi, animasi Lottie/Rive, ikon, motif sasirangan, palet warna, tipografi, token desain, **alur generasi aset & audio via AI** (prompt, gaya, kontrol kualitas), pedoman representasi budaya                                                                               | Logika gamifikasi, skema database                      |
| **PRD Frontend**           | `prd-frontend.md`         | Implementasi UI/UX di Next.js + Tailwind + Motion: komponen, Level Path, layar pelajaran & tipe soal, integrasi animasi & audio AI, **tampilan indikator status validasi & alur lapor kesalahan**, state UI gamifikasi (detail mekanik streak & hearts), responsivitas mobile-first, aksesibilitas             | Skema DB, pipeline generasi konten, desain aset mentah |
| **PRD Backend & Database** | `prd-backend-database.md` | Skema PostgreSQL/Supabase (kurikulum, pengguna, progres, XP/streak/hearts, **status validasi & label dialek**), Auth, Realtime, Storage, **integrasi Google Gen AI SDK** (generasi kosakata/TTS), alur validasi (internal + komunitas terbuka), detail mekanik streak/hearts sisi server, API & keamanan (RLS) | Tampilan UI, gaya visual, ergonomi desain              |

> Aturan ketergantungan: jika ada konflik, **PRD Master menang** untuk arah & prinsip; PRD turunan menang untuk detail teknis di domainnya masing-masing.

---

## 12. Risiko & Mitigasi

| #   | Risiko                                                                                   | Dampak                                                  | Mitigasi                                                                                                                                                                                                         |
| --- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | **Halusinasi konten AI** (Banjar low-resource) — kosakata/terjemahan/ejaan keliru tayang | Pengguna belajar bahasa yang salah; kepercayaan menurun | Tampilkan **status validasi transparan** (`ai_generated` vs `human_validated`); validasi bertahap berprioritas; **lapor kesalahan** sejak MVP; **validasi komunitas terbuka** (Fase 2) untuk koreksi skala besar |
| R2  | **TTS AI salah lafal Banjar**                                                            | Pelafalan yang dipelajari keliru                        | Tandai audio belum tervalidasi; prioritaskan validasi audio kata frekuensi tinggi; perbaiki/regenerate; evaluasi audio asli bila kualitas tak memadai (fase lanjut)                                              |
| R3  | **Animasi/ilustrasi AI keliru merepresentasikan budaya**                                 | Stereotip/menyinggung                                   | Tinjauan manusia atas aset budaya spesifik; prompt berfokus akurasi budaya; regenerate bila perlu (§8.4)                                                                                                         |
| R4  | **Biaya API AI (Gemini)** membengkak (generasi teks + TTS + gambar)                      | Beban operasional besar                                 | Generasi saat produksi/batch (bukan per-permintaan pengguna); caching agresif aset & audio; pantau kuota; tetapkan anggaran biaya per fase                                                                       |
| R5  | **Persepsi pengguna asli Banjar** menemukan banyak kesalahan di awal                     | Citra "tidak akurat"                                    | Komunikasikan jujur bahwa konten AI sedang divalidasi (positioning "arsip hidup yang terus disempurnakan"); percepat validasi item populer                                                                       |
| R6  | **Backlog validasi menumpuk** (konten tumbuh > kecepatan validasi)                       | Kualitas stagnan                                        | Prioritaskan validasi berbasis frekuensi pemakaian & laporan; buka validasi komunitas; dashboard progres validasi                                                                                                |
| R7  | **Penyalahgunaan ruang validasi terbuka** (vandalisme ala wiki)                          | Data rusak                                              | Moderasi, riwayat versi/rollback, reputasi kontributor, persetujuan akhir oleh pemilik (Fase 2 detail di PRD Backend)                                                                                            |
| R8  | **Gamifikasi terasa eksploitatif**                                                       | Kelelahan/citra negatif                                 | Desain memotivasi & memaafkan; guardrail metrics (§4.3)                                                                                                                                                          |
| R9  | **Vendor/tech lock-in** (Supabase, Gemini)                                               | Risiko ketergantungan                                   | Abstraksi layanan di backend; pisahkan logika dari penyedia (detail di PRD Backend)                                                                                                                              |
| R10 | **Keamanan & privasi data pengguna**                                                     | Pelanggaran kepercayaan/regulasi                        | RLS Supabase, prinsip data minimum (detail di PRD Backend)                                                                                                                                                       |

---

## 13. Asumsi & Batasan

### 13.1 Asumsi

- Model AI (Gemini) **mampu menghasilkan** kosakata, kalimat, audio TTS, dan aset visual Banjar dengan kualitas yang **cukup berguna** sebagai titik awal, meski belum sempurna.
- Pengguna **menerima** bahwa konten AI sedang divalidasi, asalkan statusnya transparan.
- Pengguna sasaran mayoritas **mengakses via smartphone** dengan koneksi yang bisa terbatas.
- Bahasa antarmuka & pengantar adalah **Indonesia**.
- Komunitas Banjar bersedia membantu validasi terbuka (Fase 2).

### 13.2 Batasan (Constraints)

- **Tech stack tetap:** Next.js, Tailwind CSS, Motion, Lottie/Rive, Supabase, Google Gen AI SDK.
- **Web app mobile-first** (bukan native) untuk rilis awal.
- **AI-first:** konten teks, audio (TTS), animasi, dan ilustrasi **digenerasi AI**; tanpa rekaman penutur asli di MVP.
- **Semua data tayang** (termasuk `ai_generated`), **selalu** dengan status validasi yang transparan.
- **MVP minimal 2 tema** demi kecepatan rilis; **full free** tanpa monetisasi.
- **Biaya API AI** adalah faktor pembatas operasional yang harus dipantau.
- **Validasi manusia** adalah faktor pembatas laju peningkatan kualitas (bukan laju rilis).

---

## 14. Lampiran

### 14.1 Glosarium

| Istilah                   | Arti                                                                     |
| ------------------------- | ------------------------------------------------------------------------ |
| **Bapandir**              | (Banjar, _ilustratif/perlu validasi_) bercakap/berbicara — nama produk   |
| **Sasirangan**            | Kain khas Banjar dengan teknik jahit-celup                               |
| **Laung**                 | Ikat kepala tradisional Banjar                                           |
| **Rumah Bubungan Tinggi** | Rumah adat Banjar beratap tinggi                                         |
| **Pasar Terapung**        | Pasar di atas perahu di sungai (Kalsel)                                  |
| **Bekantan**              | Monyet hidung panjang, satwa endemik ikonik Kalimantan                   |
| **XP / Streak / Hearts**  | Elemen gamifikasi (lihat §6)                                             |
| **`ai_generated`**        | Status konten hasil AI yang belum ditinjau manusia                       |
| **`human_validated`**     | Status konten yang sudah diperiksa & disetujui validator                 |
| **`flagged`**             | Status konten yang dilaporkan bermasalah, menunggu peninjauan            |
| **Validate-as-you-go**    | Strategi memvalidasi konten secara bertahap seiring waktu, bukan di muka |

### 14.2 Keputusan yang Sudah Diambil

Keputusan-keputusan kunci yang sudah final dan menjadi acuan PRD turunan:

| Topik                     | Keputusan                                                                                                                                                                    |
| ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Dialek acuan**          | Tidak dipisah di MVP. Gunakan kosakata dari **kedua ragam (Hulu & Kuala)**, masing-masing item **diberi label dialek** sebagai metadata. Fokus MVP = kosakata, bukan dialek. |
| **Cakupan konten MVP**    | **Minimal 2 tema** untuk rilis tercepat.                                                                                                                                     |
| **Sumber konten & audio** | **Full AI** (Gemini): kosakata, kalimat, dan audio (TTS). Tanpa rekaman penutur asli di MVP.                                                                                 |
| **Aset visual**           | **Full AI-generated** (animasi & ilustrasi), tetap merepresentasikan budaya Banjar, ditinjau manusia.                                                                        |
| **Strategi validasi**     | Tayangkan **semua data** dengan status transparan; validasi manusia **bertahap**.                                                                                            |
| **Validator akhir**       | **Pemilik produk** sebagai otoritas tertinggi.                                                                                                                               |
| **Validasi komunitas**    | **Ruang publik terbuka ala Wikipedia** untuk audiens asli Banjar (Fase 2).                                                                                                   |
| **Monetisasi**            | **MVP full free.** Monetisasi (in-app items, dll.) dikembangkan di fase lanjut.                                                                                              |

### 14.3 Diserahkan ke PRD Turunan (bukan pertanyaan terbuka)

- Mekanik detail **pelindung streak** & **pemulihan hearts** → PRD Frontend & Backend.
- Skema teknis **status validasi**, **label dialek**, dan **tata kelola ruang validasi terbuka** (moderasi, versioning, rollback) → PRD Backend.
- Detail **prompt & kontrol kualitas** generasi konten/audio/visual AI → PRD Aset Desain & PRD Backend.

### 14.4 Changelog

| Versi | Tanggal    | Perubahan                                                                                                                                                                                                                                         |
| ----- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1.0  | 2026-05-28 | Draft awal PRD Master Bapandir                                                                                                                                                                                                                    |
| v1.1  | 2026-05-29 | Pergeseran ke pendekatan **AI-first**: konten/audio/aset full AI; tayangkan semua data dengan status transparan; validasi bertahap + komunitas terbuka; MVP min. 2 tema & full free; dialek jadi label, bukan pemisah; keputusan kunci difinalkan |

---

_Dokumen ini adalah sumber konteks utama (payung) proyek Bapandir. Seluruh PRD turunan dan keputusan produk harus konsisten dengan prinsip di sini — terutama pendekatan **AI-first** (konten, audio, dan aset digenerasi AI), keharusan **menampilkan status validasi secara transparan**, dan **validasi manusia yang berjalan bertahap dan terbuka** untuk menjaga kepercayaan terhadap bahasa Banjar._
