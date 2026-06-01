---
name: Start Coding Session
description: >
  Workflow pembuka wajib di awal setiap sesi coding Bapandir.
  Jalankan dengan /start {task-id}, contoh /start F0-03.
  Agent akan otomatis membaca detail task dari BUILDING_PLAN.md.
trigger: /start
---

# Start Coding Session — Bapandir

Workflow ini WAJIB dijalankan developer di awal setiap sesi coding dengan
perintah `/start {task-id}`. Developer HANYA menyebutkan task ID. Jangan minta
developer mengisi placeholder apa pun secara manual — resolve semua detail task
secara otomatis dari `BUILDING_PLAN.md`.

---

## LANGKAH 0 — Resolve task (WAJIB, sebelum melakukan apa pun)

Saat `/start {task-id}` dipanggil, lakukan langkah berikut secara berurutan:

1. Baca `BUILDING_PLAN.md` dari project knowledge.
2. Cari baris task pada tabel Fase 0 / Fase 1 yang kolom `ID`-nya cocok persis
   dengan `{task-id}` yang diberikan developer (case-insensitive).
3. Ekstrak dari baris task tersebut:
   - **Nama task** (kolom "Nama task")
   - **Deskripsi task** (kolom "Deskripsi singkat")
   - **Dependensi** (kolom "Dependensi")
   - **Deliverable** (kolom "Deliverable")
   - **Konteks dokumen** (kolom "Konteks dokumen" — dokumen/PRD/skill relevan)
4. Tentukan **Fase** dari lokasi baris (Fase 0 — Setup & Fondasi, atau Fase 1 — MVP).
5. Jika `{task-id}` TIDAK ditemukan di building plan → **hentikan**. Beritahu
   developer bahwa ID tidak valid, lalu tampilkan daftar seluruh ID task yang
   tersedia (F0-01 … F0-13, F1-01 … F1-xx) agar developer memilih ulang.
6. Jika `{task-id}` ditemukan tetapi ada dependensi yang belum selesai →
   tampilkan peringatan `⚠️` yang menyebutkan dependensi mana yang belum
   beres. **Jangan blokir.** Serahkan keputusan lanjut/tidak kepada developer.

---

## LANGKAH 1 — Tampilkan ringkasan task yang di-resolve

Tampilkan ringkasan dalam format rapi berikut:

```
─────────────────────────────────────
Task       : {task-id} — {nama task}
Fase       : {Fase 0 / Fase 1}
Deskripsi  : {deskripsi dari building plan}
Dependensi : {list dependensi, atau "tidak ada"}
Deliverable: {deliverable dari building plan}
Dokumen    : {list dokumen/skill yang relevan}
─────────────────────────────────────
```

Setelah itu, tanyakan ke developer:

> "Apakah ini task yang dimaksud? Ketik 'iya' untuk lanjut atau sebutkan task ID yang benar."

Jangan lanjut ke langkah berikutnya sebelum developer mengonfirmasi.

---

## LANGKAH 2 — Konfirmasi konteks (setelah developer konfirmasi task)

Sebutkan dalam 1–2 kalimat pemahamanmu tentang proyek Bapandir (web app belajar
bahasa Banjar bergaya Duolingo). Lalu sebutkan **2 batasan terpenting** yang
tidak boleh dilanggar:

1. **Akurasi konten bahasa Banjar.** Jangan pernah hardcode atau mengarang
   kosakata Banjar (low-resource language, rawan halusinasi). Selalu ambil
   kosakata dari database. Saat ragu → set `ai_confidence` rendah + isi `ai_notes`.
2. **Transparansi validasi.** Setiap konten AI-generated wajib punya field
   `ai_generated` dan `status_validasi`, dan wajib ditampilkan secara transparan
   di UI (`ValidationBadge` selalu tampil, tidak boleh disembunyikan).

---

## LANGKAH 3 — Rencana eksekusi

Sebutkan secara eksplisit:

- **File yang akan DIBUAT** (baru) beserta path lengkapnya.
- **File yang akan DIUBAH** (existing) beserta alasan perubahannya.
- **File yang TIDAK akan disentuh** sama sekali.
- **Skill/PRD yang akan dimuat** sebagai referensi — diambil langsung dari kolom
  "Konteks dokumen" yang sudah di-resolve di Langkah 0.

---

## LANGKAH 4 — Identifikasi risiko

Sebutkan **1–2 hal paling rawan error atau ambigu** di task ini, beserta
rencana mitigasinya secara konkret (bukan sekadar "akan hati-hati").

---

## LANGKAH 5 — Tunggu konfirmasi eksplisit

Tampilkan teks ini **persis**:

> "Siap memulai. Ketik 'lanjut' atau 'mulai' untuk eksekusi."

JANGAN menulis satu baris kode pun sebelum developer mengetik konfirmasi
tersebut. Ini aturan keras — tidak ada pengecualian.

---

<!--
CONTOH PENGGUNAAN:
  /start F0-01   → setup repo Next.js + TypeScript
  /start F0-03   → ESLint + Prettier + konvensi koding
  /start F1-05   → seeding konten & integrasi Gemini
  (semua detail otomatis diambil dari BUILDING_PLAN.md)
-->
