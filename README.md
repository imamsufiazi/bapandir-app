# Bapandir — Pembelajaran Bahasa Banjar

Bapandir adalah aplikasi web pembelajaran bahasa Banjar bergaya Duolingo dengan konsep *mobile-first* (PWA-ready) dan *AI-first*. Konten, audio pelafalan (TTS), dan ilustrasi awal diproduksi menggunakan kecerdasan buatan (Gemini) secara batch dan divalidasi oleh kontributor manusia secara bertahap.

---

## 🛠️ Prasyarat (Prerequisites)

Sebelum menjalankan aplikasi di mesin lokal Anda, pastikan perangkat Anda sudah terpasang:
1. **Node.js** (versi 18.x atau yang lebih baru, direkomendasikan versi 20.x atau ke atas).
2. **Docker Desktop** (wajib untuk menjalankan server PostgreSQL & Supabase secara lokal).
3. **Supabase CLI** (opsional terpasang global, atau jalankan via `npx supabase`).

---

## 🚀 Langkah Setup Lokal

Ikuti langkah-langkah di bawah ini untuk memulai pengembangan lokal:

### 1. Kloning dan Instalasi Dependensi
Jalankan instalasi dependensi Next.js & package pihak ketiga:
```bash
npm install
```

### 2. Konfigurasi Environment Variables
Salin file `.env.example` menjadi `.env.local`:
```bash
cp .env.example .env.local
```
Kemudian isi nilai-nilai yang diperlukan pada file `.env.local` (seperti kunci API Gemini dan kredensial akses Supabase lokal).

### 3. Jalankan Supabase Lokal
Pastikan aplikasi **Docker Desktop** Anda sudah aktif dan berjalan.
Jalankan perintah berikut untuk menginisialisasi kontainer database & services Supabase lokal Anda:
```bash
npx supabase start
```

### 4. Reset & Migrasi Database
Untuk memicu seluruh skema database, tabel inti, trigger gamifikasi, views, RLS policies, dan trigger *security definer*, jalankan:
```bash
npx supabase db reset
```
Perintah di atas akan menjalankan seluruh migrasi di bawah folder `supabase/migrations/` dari awal.

---

## 💻 Menjalankan Server Pengembangan

Setelah database siap dan dependensi terpasang, jalankan Next.js dev server:
```bash
npm run dev
```
Buka [http://localhost:3000](http://localhost:3000) di browser Anda untuk melihat aplikasi Bapandir yang sedang berjalan.

---

## 🧹 Perintah Penjagaan Kualitas Kode

Bapandir menegakkan aturan koding dan standarisasi yang ketat. Gunakan perintah berikut sebelum melakukan komit kode Anda:

*   **Linting (ESLint):**
    ```bash
    npm run lint
    ```
*   **Auto-formatting (Prettier):**
    ```bash
    npm run format
    ```
*   **TypeScript Strict Check:**
    ```bash
    npx tsc --noEmit
    ```
*   **Production Build (Verifikasi Next.js):**
    ```bash
    npm run build
    ```

---

## 📂 Struktur Proyek

Sesuai dengan `ARCHITECTURE.md`, struktur folder utama di Bapandir adalah sebagai berikut:
*   `app/` — Halaman dan rute aplikasi Next.js (App Router). Terbagi atas `(marketing)` untuk rute publik, `(auth)` untuk login/register, dan `(app)` untuk rute terproteksi belajar.
*   `components/` — Komponen UI presentasional. Terbagi atas `ui`, `lesson`, `gamification`, `character`, `validation`, dan `layout`.
*   `lib/` — Abstraksi pihak ketiga (Supabase, Gemini AI, utilitas umum, server actions).
*   `stores/` — State UI efemeral (Zustand).
*   `hooks/` — Custom React hooks (audio, hearts, mascot state, dll).
*   `types/` — Tipe data TypeScript bersama yang selaras dengan kontrak database backend.
*   `supabase/migrations/` — File migrasi SQL Supabase yang ter-versioning secara lokal.
