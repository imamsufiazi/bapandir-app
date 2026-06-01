---
name: Verify Local
description: >
  Checklist verifikasi setelah task selesai — pastikan semua berjalan benar
  di lokal sebelum task ditandai done.
trigger: /verify
---

# Verify Local — Bapandir

Workflow ini dijalankan agent **setelah setiap task selesai**, dipanggil dengan
perintah `/verify`. Tujuannya: memastikan tidak ada task yang ditandai selesai
dalam kondisi broken.

## Cara agent menjalankan workflow ini

Jalankan checklist secara **berurutan**. Untuk setiap item:

1. Jalankan perintahnya.
2. Laporkan **output aktualnya** (bukan output yang diasumsikan).
3. Tandai item dengan `✅` (lulus) atau `❌` (gagal).

Jangan skip item apa pun. Jangan tandai task selesai selama masih ada `❌`.

---

## Checklist umum (WAJIB di setiap sesi, tanpa terkecuali)

1. **TypeScript check** — jalankan `npx tsc --noEmit`
   → harapan: tidak ada error.
2. **Lint check** — jalankan `npm run lint`
   → harapan: no ESLint warnings or errors.
3. **Dev server** — jalankan `npm run dev`
   → harapan: jalan di `localhost:3000` tanpa error.
4. **Dependency check** — jalankan `npm install`
   → harapan: tidak ada missing dependency.

---

## Checklist kondisional (jalankan HANYA jika task menyentuh area terkait)

### Jika menyentuh database / Supabase

- [ ] Migrasi berhasil dijalankan tanpa error.
- [ ] Tabel muncul di Supabase dashboard.
- [ ] RLS policy aktif untuk setiap tabel baru.
- [ ] Tidak ada hardcoded credentials (semua dari `.env.local`).
- [ ] Field `ai_generated` dan `status_validasi` ada di tabel konten.

### Jika menyentuh komponen UI

- [ ] Komponen render tanpa error di browser.
- [ ] Tampilan di lebar 375px tidak overflow atau broken.
- [ ] Tidak ada props TypeScript bertipe `any` atau yang hilang.
- [ ] Warna menggunakan design token Tailwind, tidak hardcode hex.

### Jika menyentuh integrasi Gemini

- [ ] API call berhasil tanpa error 400/500.
- [ ] Setiap response konten punya field `ai_generated: true`.
- [ ] Field `status_validasi` terisi dengan nilai default `"belum"`.
- [ ] Tidak ada kosakata atau kalimat bahasa Banjar yang di-hardcode di kode.
- [ ] Guardrail aktif (tidak ada konten yang lolos tanpa field validasi).

### Jika menyentuh animasi Rive atau Lottie

- [ ] File aset berhasil di-load tanpa 404.
- [ ] State machine berpindah antar state dengan benar.
- [ ] Tidak ada console error terkait aset animasi.
- [ ] Aset di-lazy load (tidak memblokir initial page load).

---

## Format laporan akhir

Setelah semua checklist selesai, agent wajib membuat laporan dengan format ini:

```
## Laporan Verifikasi — [Task ID] — [tanggal hari ini]

✅ Lulus  : [list item yang passed]
❌ Gagal  : [list item yang failed beserta error message aktualnya]
⚠️ Catatan: [hal yang perlu perhatian tapi tidak blocking]

Status: SIAP LANJUT / PERLU PERBAIKAN
```

---

## Aturan keras

- Kalau ada `❌`, agent **wajib perbaiki dulu**, lalu jalankan `/verify` lagi
  dari awal. Tidak boleh lanjut dengan item gagal yang belum beres.
- Task **baru boleh ditandai selesai** di `BUILDING_PLAN.md` kalau status
  laporan = **SIAP LANJUT**.
- Laporan verifikasi bisa di-paste ke komentar commit sebagai dokumentasi.
