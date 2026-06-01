# BUILDING_PLAN.md — Bapandir

> **Rencana pembangunan bertahap (Fase 0 & Fase 1 / MVP)** untuk web app pembelajaran bahasa Banjar bergaya Duolingo. Dokumen ini adalah panduan _vibe coding_ dengan AI coding assistant: tiap task ditulis cukup spesifik agar bisa langsung dijadikan prompt instruksi.

| Atribut               | Keterangan                                                                                                                                         |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Produk**            | Bapandir                                                                                                                                           |
| **Tipe Dokumen**      | Building Plan (panduan eksekusi)                                                                                                                   |
| **Versi**             | v1.0                                                                                                                                               |
| **Scope dokumen ini** | **Hanya Fase 0 (Setup & Fondasi) dan Fase 1 (MVP).** Fase 2 dst. direncanakan terpisah.                                                            |
| **Mengacu pada**      | PRD Master v1.1 · PRD Backend & Database v1.1 · PRD Frontend v1.0 · PRD Aset Desain v1.0 · ARCHITECTURE.md                                         |
| **Tech stack**        | Next.js (App Router) · TypeScript · Tailwind CSS · Motion · Lottie/Rive · Supabase (PostgreSQL/Auth/Storage/Realtime) · Google Gen AI SDK (Gemini) |

> **⚠️ Prinsip non-negotiable yang mengikat SEMUA task (dari PRD Master & ARCHITECTURE):**
>
> 1. **Jangan pernah mengarang kosakata Banjar.** Banjar adalah _low-resource language_, AI rawan halusinasi. Saat ragu → set `ai_confidence` rendah + isi `ai_notes`. Tandai kata yang tidak yakin.
> 2. **Transparansi validasi wajib.** `ValidationBadge` (`ai_generated`/`flagged`/`human_validated`) **selalu** tampil untuk konten bahasa. Dilarang menyembunyikan status.
> 3. **Server-authoritative.** Kebenaran jawaban, XP, streak, hearts, SRS **dihitung di server** (Postgres function `security definer`). Klien hanya optimistic + rekonsiliasi.
> 4. **AI di waktu produksi (batch), bukan per-request pengguna.** Gemini dipanggil saat seeding/produksi konten, hasil di-cache di DB/Storage.
> 5. **Mobile-first.** Layout sesi soal dioptimalkan ~360–430px; `lg+` dibatasi `max-w-md` di tengah.

---

## Daftar Isi

1. [Ringkasan Fase](#1-ringkasan-fase)
2. [Fase 0 — Setup & Fondasi](#2-fase-0--setup--fondasi)
3. [Fase 1 — MVP](#3-fase-1--mvp)
4. [Urutan Pengerjaan yang Direkomendasikan (Mermaid)](#4-urutan-pengerjaan-yang-direkomendasikan-mermaid)
5. [Definition of Done per Fase](#5-definition-of-done-per-fase)
6. [Panduan Konteks Dokumen per Area](#6-panduan-konteks-dokumen-per-area)

---

## 1. Ringkasan Fase

| Fase       | Nama                                         | Scope singkat                                                                                                                                                                                                                                                                                       | Deliverable                                                                                                                                                                                        | Kompleksitas |
| ---------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **Fase 0** | Setup & Fondasi                              | Init repo Next.js + TS, Tailwind, struktur folder sesuai ARCHITECTURE, Supabase project, migrasi skema DB awal, RLS, env, ESLint/Prettier, abstraksi `lib/`.                                                                                                                                        | Aplikasi kosong `npm run dev` jalan tanpa error; DB terskema penuh dengan RLS aktif; klien Supabase tersambung; lint bersih.                                                                       | **L**        |
| **Fase 1** | MVP — "Rilis cepat, kaya konten, transparan" | Onboarding ringkas + Auth; seeding konten 2 tema via Gemini (batch) + TTS; sesi belajar 2 tipe soal (multiple_choice + listen_choose); gamifikasi XP/streak/hearts + unlock; UI mobile-first (home, soal, hasil, profil); maskot idle/senang/sedih; `ValidationBadge` transparan + lapor kesalahan. | Alur belajar 2 tema end-to-end berjalan lokal untuk user nyata: daftar → belajar → jawab → dapat XP → streak → lihat hasil & profil; status validasi tampil transparan; lapor kesalahan berfungsi. | **XL**       |

> Tema MVP final (PRD Backend §13.2): **1 course** ("Banjar untuk Pemula") berisi **2 unit/tema**: **Salam & Sapaan** dan **Keluarga**.

---

## 2. Fase 0 — Setup & Fondasi

> Tujuan: semua fondasi teknis ada & berjalan **lokal** (`npm run dev`) tanpa error. **Tidak perlu deploy** ke platform manapun.

| ID        | Nama task                                            | Deskripsi singkat                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Dependensi                        | Deliverable                                                                        | Konteks dokumen                                                                  |
| --------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| **F0-01** | Init repo Next.js + TypeScript                       | Inisialisasi project `bapandir-web` dengan Next.js App Router + TypeScript `strict` mode aktif. Konfigurasi `next.config`, `tsconfig` (strict, path alias `@/*`). Verifikasi `npm run dev` menampilkan halaman default.                                                                                                                                                                                                                                                                                                                                            | —                                 | Repo Next.js App Router jalan di `localhost:3000`; TS strict aktif.                | ARCHITECTURE.md (§4, §5.4)                                                       |
| **F0-02** | Konfigurasi Tailwind CSS                             | Pasang & konfigurasi Tailwind (`tailwind.config.ts`, `globals.css`). Set breakpoint mobile-first (`sm`/`md`/`lg`) dan wrapper `max-w-md` terpusat untuk layout app. Siapkan placeholder token warna (palet sasirangan) sebagai CSS variables — nilai final dari PRD Aset Desain menyusul.                                                                                                                                                                                                                                                                          | F0-01                             | Tailwind aktif; utility class bekerja; container mobile-first siap.                | ARCHITECTURE.md (§4) · PRD Frontend (§8.1) · PRD Aset Desain (token warna/palet) |
| **F0-03** | ESLint + Prettier + konvensi koding                  | Setup ESLint (Next.js + TS) & Prettier. Tegakkan konvensi naming dari ARCHITECTURE §5.1 (PascalCase komponen, camelCase hook `use*`, `*Store` Zustand, snake_case DB). Tambah script `lint` & `format`.                                                                                                                                                                                                                                                                                                                                                            | F0-01                             | `npm run lint` bersih; format konsisten otomatis.                                  | ARCHITECTURE.md (§5.1, §5.4)                                                     |
| **F0-04** | Struktur folder lengkap sesuai ARCHITECTURE          | Buat seluruh struktur folder: `app/(marketing)`, `app/(auth)`, `app/(app)`, `app/api`, `components/{ui,lesson,gamification,character,validation,layout}`, `lib/{supabase,actions,ai,utils}`, `stores/`, `hooks/`, `types/`, `public/{animations,icons}`, `supabase/migrations/`. Isi dengan placeholder/`index` minimal agar terlihat & importable.                                                                                                                                                                                                                | F0-01                             | Struktur folder lengkap & konsisten dengan ARCHITECTURE §4.                        | ARCHITECTURE.md (§4) · PRD Frontend (§1.2)                                       |
| **F0-05** | Konfigurasi environment variables                    | Buat `.env.example` & `.env.local` berisi SEMUA env dari ARCHITECTURE §6 (nama saja, tanpa rahasia di git): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only), `GEMINI_API_KEY`, `GEMINI_TEXT_MODEL`, `GEMINI_TTS_MODEL`, `GEMINI_DAILY_TOKEN_BUDGET`, `GEMINI_DAILY_TTS_BUDGET`, `SUPABASE_AUDIO_BUCKET`, `SIGNED_URL_TTL_SECONDS`, `HEART_REFILL_MINUTES`, `NEXT_PUBLIC_APP_URL`. Tambah validasi env (mis. modul `lib/utils/env.ts`).                                                                      | F0-01                             | `.env.example` lengkap; env tervalidasi; rahasia tidak masuk git.                  | ARCHITECTURE.md (§6)                                                             |
| **F0-06** | Setup Supabase project + CLI                         | Buat project Supabase, inisialisasi Supabase CLI lokal (`supabase init`), hubungkan ke project. Siapkan folder `supabase/migrations/`. Verifikasi koneksi.                                                                                                                                                                                                                                                                                                                                                                                                         | F0-05                             | Supabase project aktif; CLI tersambung; migrasi siap dijalankan.                   | PRD Backend (§13.1) · ARCHITECTURE.md (§6, §7)                                   |
| **F0-07** | Migrasi DB — extensions, enums & tabel inti          | Migrasi pertama: `pgcrypto`, `pg_trgm`; semua ENUM (`validation_status`, `dialect_label`, `question_type`, `content_source`, `flag_status`, `achievement_kind`, `audio_source`); tabel kurikulum (`courses`, `units`, `lessons`, `lesson_vocabulary`), konten (`vocabulary`, `questions`, `answer_options`), progres, gamifikasi (`user_xp`, `xp_events`, `streaks`, `hearts`, `achievements`, `user_achievements`), SRS (`user_vocab_srs`), validasi (`content_flags`, `vocab_revisions`), `profiles`. Ikuti urutan: extensions/enums → tabel inti → FK lanjutan. | F0-06                             | Skema penuh ter-migrasi sesuai PRD Backend §3; `supabase db reset` sukses.         | PRD Backend (§3 lengkap, §13.1)                                                  |
| **F0-08** | Migrasi DB — tabel audio & FK lanjutan               | Tabel `audio_assets` (TTS AI, dengan `validation_status`), lalu `ALTER TABLE questions ADD CONSTRAINT fk_questions_audio`. Bucket Storage `audio` (private), `illustrations`, `animations`.                                                                                                                                                                                                                                                                                                                                                                        | F0-07                             | `audio_assets` ada; FK audio tersambung; bucket Storage privat dibuat.             | PRD Backend (§5, §13.1)                                                          |
| **F0-09** | Migrasi DB — functions, triggers gamifikasi & SRS    | Postgres functions `security definer`: `handle_new_user()` + trigger `on_auth_user_created`, `set_updated_at()` (trigger generik), `award_xp`, `touch_streak`, `get_hearts`, `update_srs`. Pakai `HEART_REFILL_MINUTES` untuk refill hearts.                                                                                                                                                                                                                                                                                                                       | F0-07                             | Semua function & trigger server-authoritative ter-migrasi & teruji manual via SQL. | PRD Backend (§6.1, §7, §8)                                                       |
| **F0-10** | Migrasi DB — RLS policies & views                    | Aktifkan RLS di **semua** tabel (default deny). Policy: konten kurikulum read-only publik (published); data pengguna `auth.uid() = user_id`; mutasi nilai hanya via function/`service_role`. Buat views: `leaderboard_alltime` (matview), `leaderboard_weekly`, `vocabulary_validation_queue`.                                                                                                                                                                                                                                                                     | F0-09                             | RLS aktif di semua tabel; policy sesuai §6.3; views tersedia.                      | PRD Backend (§6, §3.8, §2.3) · ARCHITECTURE.md (§8)                              |
| **F0-11** | Klien Supabase (browser/server/middleware)           | Implement `lib/supabase/client.ts` (browser, untuk Auth & Realtime), `lib/supabase/server.ts` (RSC, cookie-based via `@supabase/ssr`), dan `middleware.ts` (refresh sesi + guard rute `(app)` → redirect `/login` bila tanpa sesi).                                                                                                                                                                                                                                                                                                                                | F0-04, F0-06                      | Tiga klien Supabase bekerja; middleware refresh sesi & guard rute.                 | ARCHITECTURE.md (§5.3) · PRD Frontend (§7.1, §7.2) · PRD Backend (§6)            |
| **F0-12** | Abstraksi vendor: `lib/ai` & `lib/db` + tipe bersama | Buat `lib/ai/gemini.ts` (bungkus `@google/genai`, baca model & budget dari env) dan skeleton `lib/db/*`. Buat `types/` untuk shape data selaras kontrak backend (vocab, question, validation_status, dll). Belum memanggil API — hanya struktur & tipe.                                                                                                                                                                                                                                                                                                            | F0-05, F0-07                      | Modul abstraksi vendor & tipe bersama siap dipakai fase 1.                         | ARCHITECTURE.md (§5.4, §7) · PRD Backend (§1, §10.4)                             |
| **F0-13** | Verifikasi end-to-end lokal                          | Jalankan `npm run dev` + `npm run lint` + `supabase db reset`. Pastikan app render halaman placeholder, klien Supabase connect (cek sesi kosong), tidak ada error console/TS. Tulis README ringkas cara menjalankan lokal.                                                                                                                                                                                                                                                                                                                                         | F0-02, F0-03, F0-10, F0-11, F0-12 | Semua berjalan lokal tanpa error; README setup tersedia.                           | ARCHITECTURE.md (§4, §6)                                                         |

---

## 3. Fase 1 — MVP

> Tujuan: alur belajar 2 tema berjalan **end-to-end** untuk user nyata, dengan status validasi transparan & gamifikasi inti. Diurutkan dari yang paling foundational (konten & auth) ke UI & polish.

### 3.1 Area: Database & Konten (seeding + Gemini)

| ID        | Nama task                                        | Deskripsi singkat                                                                                                                                                                                                                                                                                                                                                               | Dependensi          | Deliverable                                                                            | Konteks dokumen                                                     |
| --------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| **F1-01** | Modul generasi konten Gemini (batch)             | Implement `generateVocab(topic, count)` di `lib/ai/gemini.ts`: system prompt anti-halusinasi (PRD Backend §10.2), `responseMimeType: application/json` + `responseSchema`, parse aman via **Zod `safeParse`**. Output ditandai `ai_generated` + `ai_confidence` + `ai_notes` + label dialek. Hormati budget token (env). **Tidak** dipanggil per-request user.                  | F0-12               | Fungsi generate vocab terstruktur & ter-guardrail; output Zod-valid.                   | PRD Backend (§2, §10) · ARCHITECTURE.md (§8 "Akurasi", §2.2)        |
| **F1-02** | Modul generasi TTS Gemini → Storage              | Implement `generateTTS(vocabId)`: generate audio Banjar TTS, simpan ke bucket `audio` (private), insert `audio_assets` (`ai_tts`, `ai_generated`, `storage_path`). Caching agresif (skip bila sudah ada). Hormati `GEMINI_DAILY_TTS_BUDGET`.                                                                                                                                    | F0-08, F1-01        | Pipeline TTS batch; audio tersimpan di Storage + record DB.                            | PRD Backend (§5, §10.1, §10.4) · ARCHITECTURE.md (§2.2, §8 "Audio") |
| **F1-03** | Generasi soal dari kosakata DB (anti-halusinasi) | Bangun `questions` + `answer_options` **hanya dari `vocabulary` yang ada di DB** (bukan teks bebas runtime). Distraktor diambil dari kosakata valid/sejenis lain. Mulai dengan tipe `multiple_choice` & `listen_choose`. Jawaban benar selalu mengacu record nyata.                                                                                                             | F1-01               | Soal 2 tipe ter-generate dari kosakata nyata; tidak ada halusinasi runtime.            | PRD Backend (§2.2 poin 7, §10.2)                                    |
| **F1-04** | Script seeding awal MVP (2 tema)                 | Script seed: 1 `course` "Banjar untuk Pemula", 2 `units` (**Salam & Sapaan**, **Keluarga**), beberapa `lessons` per unit. Jalankan F1-01 → simpan kosakata `ai_generated`. Jalankan F1-03 → soal. Jalankan F1-02 → TTS untuk kata frekuensi tinggi. Seed `achievements` dasar (`first_lesson`, `streak_7`, `streak_30`). Kosakata **tidak** ditulis manual sebagai "kebenaran". | F1-01, F1-02, F1-03 | DB terisi konten 2 tema (status transparan) + achievements; siap dipakai sesi belajar. | PRD Backend (§13.2) · PRD Master (§14.2, §9.1)                      |

### 3.2 Area: Auth (register, login, session, protected routes)

| ID        | Nama task                        | Deskripsi singkat                                                                                                                                                                                                                                             | Dependensi   | Deliverable                                                           | Konteks dokumen                                            |
| --------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | --------------------------------------------------------------------- | ---------------------------------------------------------- |
| **F1-05** | Halaman Register + Login         | `app/(auth)/register/page.tsx` & `login/page.tsx` (Client Components). `AuthForm` dengan validasi Zod sisi klien, Supabase Auth (email/password). Trigger backend membuat baris `profiles/user_xp/streaks/hearts` (F0-09). Setelah sukses → redirect `/home`. | F0-11, F0-09 | User bisa daftar & masuk; baris awal pengguna otomatis terbuat.       | PRD Frontend (§2.2, §7.2) · PRD Backend (§6.1)             |
| **F1-06** | Protected routes `(app)` + shell | `app/(app)/layout.tsx`: verifikasi sesi server-side (redirect bila kosong), render `AppShell` + `BottomNav`, hidrasi `userProgressStore` dari data server. Logout membersihkan store & redirect.                                                              | F1-05        | Rute `(app)` terlindungi; shell + nav bawah tampil; logout berfungsi. | PRD Frontend (§1.3, §7.2, §3) · ARCHITECTURE.md (§4, §5.2) |

### 3.3 Area: Sesi Belajar (2 tipe soal + Server Actions)

| ID        | Nama task                                                | Deskripsi singkat                                                                                                                                                                                                                                                                                                      | Dependensi                      | Deliverable                                                     | Konteks dokumen                                                    |
| --------- | -------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------ |
| **F1-07** | Server Actions data sesi (`getCoursePath`, `getLesson`)  | Implement di `lib/actions/`: `getCoursePath(courseId)` → units+lessons + status unlock + progres; `getLesson(lessonId)` → lesson + questions + answer_options + `validation_status` tiap item + **signed audio URL** (TTL dari env). Cek unlock. Tidak menyaring berdasar validasi.                                    | F1-04, F0-11                    | Server Actions baca data sesi & path siap dipakai UI.           | PRD Backend (§9, §7.4) · PRD Frontend (§2.3, §2.4)                 |
| **F1-08** | Server Actions mutasi (`submitAnswer`, `completeLesson`) | `submitAnswer`: kebenaran **dihitung di server** (bandingkan DB), update `user_question_attempts`, hearts (−1 bila salah), `update_srs`, `vocabulary.usage_count`. **Tidak** terima `isCorrect` dari klien. `completeLesson`: `award_xp` + `touch_streak` + cek achievements dalam satu transaksi. Validasi input Zod. | F1-07, F0-09                    | Mutasi jawaban & penyelesaian pelajaran server-authoritative.   | PRD Backend (§9, §7) · ARCHITECTURE.md (§8 "Server-authoritative") |
| **F1-09** | `sessionStore` + state management sesi                   | `stores/sessionStore.ts` (Zustand): daftar soal, indeks, jawaban sementara, status per soal, hearts sesi, akurasi berjalan. `userProgressStore` & `audioStore`. Optimistic update + **rekonsiliasi** dengan respons server.                                                                                            | F1-08                           | Store sesi efemeral + rekonsiliasi server bekerja.              | PRD Frontend (§6) · ARCHITECTURE.md (§5.3)                         |
| **F1-10** | Tipe soal `multiple_choice`                              | `QuestionRenderer` + `AnswerButton` (state default/selected/correct/wrong). "Periksa" aktif saat satu opsi dipilih. State correct/wrong **hanya** setelah respons server.                                                                                                                                              | F1-09                           | Soal pilihan ganda dapat dikerjakan end-to-end.                 | PRD Frontend (§4.1, §3.1, §4)                                      |
| **F1-11** | Tipe soal `listen_choose` + `AudioPlayerMini`            | Pemutar audio dari **signed URL** (auto-play sekali, putar ulang). Fallback teks Banjar bila audio gagal. Penanda halus bila `audio_assets.validation_status = ai_generated`. Pilihan jawaban seperti multiple choice.                                                                                                 | F1-09, F1-11 deps audio (F1-02) | Soal dengar & pilih bekerja + fallback teks robust.             | PRD Frontend (§4.4, §5.4) · PRD Backend (§5)                       |
| **F1-12** | `AnswerFeedbackModal` + flow sesi + transisi             | Modal feedback benar/salah + jawaban benar + lanjut. Flow sesi sesuai diagram PRD Frontend §4.7 (termasuk sheet kehabisan hearts = jeda, bukan hukuman). Transisi antar soal via Motion (`AnimatePresence`), hormati `prefers-reduced-motion`.                                                                         | F1-10, F1-11                    | Satu sesi pelajaran mengalir mulus dari soal pertama → selesai. | PRD Frontend (§4.6, §4.7, §5.2)                                    |

### 3.4 Area: Gamifikasi Dasar (XP, streak, hearts, unlock)

| ID        | Nama task                                                      | Deskripsi singkat                                                                                                                                                                                                   | Dependensi   | Deliverable                                                         | Konteks dokumen                                  |
| --------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------- | ------------------------------------------------ |
| **F1-13** | Komponen gamifikasi: `XPBar`, `HeartsDisplay`, `StreakCounter` | `XPBar` (progres soal/XP, animasi via Motion), `HeartsDisplay` (hearts + countdown refill via `get_hearts`/`HEART_REFILL_MINUTES`), `StreakCounter` (streak + animasi). Ditampilkan di `TopBar` Home & header sesi. | F1-06, F1-09 | Indikator XP/hearts/streak hidup & sinkron dengan server.           | PRD Frontend (§3, §3.1) · PRD Backend (§7)       |
| **F1-14** | Unlock level (lesson/unit berurutan)                           | Logika unlock: lesson terbuka jika lesson sebelumnya `completed`; lesson pertama selalu terbuka. Dihitung di `getCoursePath` (server). `LessonNode` render status locked/available/completed.                       | F1-07        | Jalur belajar terkunci berurutan; progres membuka level berikutnya. | PRD Backend (§7.4, §9) · PRD Frontend (§2.3, §3) |

### 3.5 Area: UI Mobile-First (home, soal, hasil, profil)

| ID        | Nama task                              | Deskripsi singkat                                                                                                                                                                                                            | Dependensi                 | Deliverable                                                         | Konteks dokumen                                            |
| --------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- | ------------------------------------------------------------------- | ---------------------------------------------------------- |
| **F1-15** | Komponen UI primitif + `BottomNav`     | `components/ui/` (Button, Card, Badge, Toggle), `components/layout/` (AppShell, BottomNav, Skeletons). Mobile-first, touch target ≥44px, kontras WCAG AA.                                                                    | F0-02                      | Pustaka primitif & layout konsisten siap dipakai semua halaman.     | PRD Frontend (§3, §8, §9) · PRD Aset Desain (token visual) |
| **F1-16** | Onboarding `/onboarding`               | `OnboardingCarousel`, `MotivationPicker` (pilihan motivasi disimpan sementara di `uiStore`/localStorage → `profiles.motivation` saat register), `MascotPlayer` state `welcome`, CTA daftar/masuk.                            | F1-15                      | Layar sambutan + pemilihan motivasi → mengalir ke register.         | PRD Frontend (§2.1, §7.2) · PRD Master (§5.1 F1)           |
| **F1-17** | Home / Peta Level `/home`              | Server Component fetch `getCoursePath`. `LevelPath` (jalur bertema sungai/pasar terapung), `LessonNode` (locked/available/completed), `TopBar` (XP/streak/hearts).                                                           | F1-13, F1-14, F1-15        | Peta level tampil dengan progres & status unlock; node bisa dibuka. | PRD Frontend (§2.3, §3) · PRD Aset Desain (tema visual)    |
| **F1-18** | Halaman Sesi Soal `/lesson/[lessonId]` | Client Component dominan: `LessonHeader` (progress bar soal, keluar, `HeartsDisplay`), `QuestionRenderer`, `MascotPlayer`, `ValidationBadge`, `FlagContentButton`, `AudioPlayerMini`. Rangkai komponen sesi jadi satu layar. | F1-12, F1-13, F1-19, F1-21 | Layar sesi soal lengkap & fungsional end-to-end.                    | PRD Frontend (§2.4, §3, §4)                                |
| **F1-19** | Hasil Sesi `/result/[lessonId]`        | Recap dari `completeLesson`: `ResultSummary` (count-up XP), `StreakCelebration`, `AccuracyRing`, `MascotPlayer` state `celebrate`.                                                                                           | F1-08, F1-15               | Layar recap performa setelah pelajaran selesai.                     | PRD Frontend (§2.5) · PRD Backend (§9)                     |
| **F1-20** | Profil dasar `/profile`                | Server Component fetch `getProfile`: `ProfileHeader`, `StatGrid` (total XP, streak terpanjang, pelajaran selesai). Versi ringkas (badge collection minimal).                                                                 | F1-06                      | Layar profil dengan statistik belajar dasar.                        | PRD Frontend (§2.7) · PRD Backend (§9)                     |

### 3.6 Area: Maskot & Animasi Minimal

| ID        | Nama task                                             | Deskripsi singkat                                                                                                                                                                                                                                                                                                                                                          | Dependensi | Deliverable                                          | Konteks dokumen                                                                              |
| --------- | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **F1-21** | `MascotPlayer` + `useMascotState` (idle/senang/sedih) | Pemutar maskot (Rive/Lottie) dengan state machine minimal MVP: **idle** + **happy** (jawaban benar) + **encourage/sedih** (jawaban salah, menyemangati bukan menghukum). `dynamic import` `ssr:false`, lazy-load setelah soal pertama, poster statis untuk `prefers-reduced-motion`. State `welcome`/`celebrate`/`sleepy` boleh map sementara ke idle bila aset belum ada. | F1-09      | Maskot bereaksi idle/senang/sedih saat sesi belajar. | PRD Frontend (§5.1, §5.3) · PRD Aset Desain (maskot, state) · ARCHITECTURE.md (§8 "Animasi") |

### 3.7 Area: Transparansi Validasi (badge + lapor kesalahan)

| ID        | Nama task                                         | Deskripsi singkat                                                                                                                                                                                                                                                                                                                              | Dependensi   | Deliverable                                                         | Konteks dokumen                                                                    |
| --------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ | ------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| **F1-22** | `ValidationBadge` (komponen kritis)               | Badge transparansi: mapping `human_validated`/`ai_generated`/`flagged` → ikon+label+warna+tooltip (PRD Frontend §3.2). Non-intrusif di sudut kartu, tap untuk detail. Tekanan visual lebih kuat bila `ai_confidence < 0.5`. **Tidak boleh disembunyikan** untuk `ai_generated`. Sertakan ikon+label (bukan hanya warna) untuk a11y/buta warna. | F1-15        | Badge status validasi tampil di kartu soal & VocabCard; transparan. | PRD Frontend (§3.2, §9) · PRD Backend (§2.1) · ARCHITECTURE.md (§8 "Transparansi") |
| **F1-23** | `FlagContentButton` + Server Action `flagContent` | Tombol lapor di sudut kartu soal/VocabCard → modal alasan. `flagContent` (Server Action): set item → `flagged`, `flag_count += 1`, insert `content_flags`. Validasi Zod + rate-limit.                                                                                                                                                          | F1-22, F0-09 | User bisa melaporkan konten keliru; status berubah `flagged`.       | PRD Backend (§9, §3.10, §12) · PRD Frontend (§3) · PRD Master (§5.1 F18)           |

---

## 4. Urutan Pengerjaan yang Direkomendasikan (Mermaid)

```mermaid
flowchart TD
    %% ===== FASE 0 =====
    subgraph F0["Fase 0 — Setup & Fondasi"]
        F0_01["F0-01 Init Next.js+TS"]
        F0_02["F0-02 Tailwind"]
        F0_03["F0-03 ESLint/Prettier"]
        F0_04["F0-04 Struktur folder"]
        F0_05["F0-05 Env vars"]
        F0_06["F0-06 Supabase + CLI"]
        F0_07["F0-07 Migrasi: enums+tabel inti"]
        F0_08["F0-08 Migrasi: audio+FK"]
        F0_09["F0-09 Functions+triggers"]
        F0_10["F0-10 RLS+views"]
        F0_11["F0-11 Klien Supabase+middleware"]
        F0_12["F0-12 lib/ai, lib/db, types"]
        F0_13["F0-13 Verifikasi lokal"]
    end

    F0_01 --> F0_02
    F0_01 --> F0_03
    F0_01 --> F0_04
    F0_01 --> F0_05
    F0_05 --> F0_06
    F0_06 --> F0_07
    F0_07 --> F0_08
    F0_07 --> F0_09
    F0_09 --> F0_10
    F0_04 --> F0_11
    F0_06 --> F0_11
    F0_05 --> F0_12
    F0_07 --> F0_12
    F0_02 --> F0_13
    F0_03 --> F0_13
    F0_10 --> F0_13
    F0_11 --> F0_13
    F0_12 --> F0_13

    %% ===== FASE 1 =====
    subgraph F1["Fase 1 — MVP"]
        F1_01["F1-01 Gemini vocab"]
        F1_02["F1-02 Gemini TTS"]
        F1_03["F1-03 Generasi soal"]
        F1_04["F1-04 Seeding 2 tema"]
        F1_05["F1-05 Register/Login"]
        F1_06["F1-06 Protected routes+shell"]
        F1_07["F1-07 Actions baca (getLesson)"]
        F1_08["F1-08 Actions mutasi (submitAnswer)"]
        F1_09["F1-09 sessionStore"]
        F1_10["F1-10 Soal multiple_choice"]
        F1_11["F1-11 Soal listen_choose"]
        F1_12["F1-12 Feedback+flow sesi"]
        F1_13["F1-13 XP/Hearts/Streak UI"]
        F1_14["F1-14 Unlock level"]
        F1_15["F1-15 UI primitif+BottomNav"]
        F1_16["F1-16 Onboarding"]
        F1_17["F1-17 Home/Peta Level"]
        F1_18["F1-18 Layar Sesi Soal"]
        F1_19["F1-19 Hasil Sesi"]
        F1_20["F1-20 Profil dasar"]
        F1_21["F1-21 MascotPlayer"]
        F1_22["F1-22 ValidationBadge"]
        F1_23["F1-23 FlagContent"]
    end

    %% Fase 0 -> Fase 1
    F0_13 --> F1_01
    F0_13 --> F1_05
    F0_13 --> F1_15

    %% Konten
    F1_01 --> F1_02
    F1_01 --> F1_03
    F1_02 --> F1_04
    F1_03 --> F1_04

    %% Auth
    F1_05 --> F1_06

    %% Sesi belajar
    F1_04 --> F1_07
    F1_06 --> F1_07
    F1_07 --> F1_08
    F1_08 --> F1_09
    F1_09 --> F1_10
    F1_02 --> F1_11
    F1_09 --> F1_11
    F1_10 --> F1_12
    F1_11 --> F1_12

    %% Gamifikasi
    F1_06 --> F1_13
    F1_09 --> F1_13
    F1_07 --> F1_14

    %% UI
    F1_15 --> F1_16
    F1_13 --> F1_17
    F1_14 --> F1_17
    F1_15 --> F1_17
    F1_12 --> F1_18
    F1_13 --> F1_18
    F1_21 --> F1_18
    F1_22 --> F1_18
    F1_08 --> F1_19
    F1_15 --> F1_19
    F1_06 --> F1_20

    %% Maskot & validasi
    F1_09 --> F1_21
    F1_15 --> F1_22
    F1_22 --> F1_23

    classDef phase0 fill:#e8f0fe,stroke:#4285f4;
    classDef phase1 fill:#fef3e8,stroke:#f4a142;
    class F0_01,F0_02,F0_03,F0_04,F0_05,F0_06,F0_07,F0_08,F0_09,F0_10,F0_11,F0_12,F0_13 phase0;
    class F1_01,F1_02,F1_03,F1_04,F1_05,F1_06,F1_07,F1_08,F1_09,F1_10,F1_11,F1_12,F1_13,F1_14,F1_15,F1_16,F1_17,F1_18,F1_19,F1_20,F1_21,F1_22,F1_23 phase1;
```

**Jalur paralel yang bisa dikerjakan bersamaan:**

- **Setelah F0-13:** tiga jalur independen bisa mulai bareng — **Konten** (F1-01→04), **Auth** (F1-05→06), dan **UI primitif** (F1-15).
- **F0 sendiri:** F0-02, F0-03, F0-04, F0-05 paralel setelah F0-01.
- **UI presentasional** (F1-15→16, F1-22) bisa berjalan paralel dengan jalur backend konten (F1-01→04) selama tidak butuh data nyata.

**Jalur kritis (sequential, tidak bisa dilompati):**
F0-01 → F0-06 → F0-07 → F0-09 → F0-10 → F0-13 → F1-01 → F1-04 → F1-07 → F1-08 → F1-09 → F1-10/F1-11 → F1-12 → F1-18.

---

## 5. Definition of Done per Fase

### 5.1 Fase 0 — DoD (semua berjalan lokal tanpa error)

- [ ] `npm run dev` menampilkan aplikasi tanpa error di console/terminal.
- [ ] `npm run lint` bersih (0 error); Prettier konsisten.
- [ ] TypeScript `strict` aktif; tidak ada `any` yang tidak disengaja; `tsc --noEmit` lulus.
- [ ] Struktur folder lengkap sesuai ARCHITECTURE §4.
- [ ] `supabase db reset` menjalankan semua migrasi tanpa error; skema penuh sesuai PRD Backend §3.
- [ ] **RLS aktif di SEMUA tabel** (default deny); konten kurikulum read-only publik, data pengguna terbatas `auth.uid()`.
- [ ] Semua Postgres function `security definer` (`handle_new_user`, `award_xp`, `touch_streak`, `get_hearts`, `update_srs`) ada & teruji manual via SQL.
- [ ] Bucket Storage `audio` (private) dibuat; views (`leaderboard_*`, `vocabulary_validation_queue`) tersedia.
- [ ] Klien Supabase (browser/server) tersambung; `middleware.ts` refresh sesi & guard rute `(app)`.
- [ ] `.env.example` lengkap; tidak ada rahasia di git; env tervalidasi saat boot.
- [ ] README setup lokal tersedia.

### 5.2 Fase 1 — DoD (checklist fitur MVP berfungsi end-to-end)

- [ ] **Auth:** user bisa register & login; baris `profiles/user_xp/streaks/hearts` otomatis terbuat; rute `(app)` terlindungi; logout berfungsi.
- [ ] **Konten:** DB terisi 2 tema (Salam & Sapaan, Keluarga) hasil Gemini berstatus `ai_generated`; soal dibangun **hanya dari kosakata DB**; TTS tersedia untuk kata frekuensi tinggi; achievements dasar ter-seed.
- [ ] **Sesi belajar:** minimal 2 tipe soal berfungsi end-to-end — `multiple_choice` & `listen_choose` (dengan fallback teks bila audio gagal).
- [ ] **Server-authoritative:** kebenaran jawaban, XP, hearts, streak, SRS dihitung di server; klien tidak pernah mengirim `isCorrect`/nilai final; optimistic UI direkonsiliasi.
- [ ] **Gamifikasi:** XP bertambah, streak ter-update (lazy, berbasis timezone), hearts berkurang saat salah & refill berbasis waktu; level terbuka berurutan.
- [ ] **UI mobile-first:** Home (peta level), Sesi Soal, Hasil Sesi, Profil dasar tampil & responsif (~360–430px, `lg+` `max-w-md`).
- [x] **Maskot:** bereaksi minimal idle + senang + sedih saat sesi; poster statis untuk `prefers-reduced-motion`.
- [ ] **Transparansi validasi:** `ValidationBadge` tampil untuk SEMUA konten bahasa (tidak disembunyikan untuk `ai_generated`); tekanan visual lebih kuat untuk confidence rendah.
- [ ] **Lapor kesalahan:** `FlagContentButton` berfungsi; konten yang dilaporkan menjadi `flagged`.
- [ ] **Alur utama lengkap:** daftar → onboarding/motivasi → home → masuk pelajaran → jawab soal → dapat feedback & XP → selesai → lihat hasil → streak ter-update → profil memperlihatkan statistik. Semua berjalan **lokal** tanpa error.

---

## 6. Panduan Konteks Dokumen per Area

> Gunakan tabel ini tiap sesi coding agar AI mendapat konteks **tepat & minimal** — tidak dibebani semua dokumen sekaligus. ARCHITECTURE.md hampir selalu relevan sebagai orientasi singkat.

| Area Pengerjaan                              | Dokumen WAJIB disertakan ke AI                                                                  | Dokumen opsional (bila relevan)                                          |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **Setup proyek & tooling** (F0-01–05)        | ARCHITECTURE.md (§4, §5, §6)                                                                    | PRD Frontend (§1.2, §10 dependency)                                      |
| **Setup Supabase & migrasi DB** (F0-06–10)   | PRD Backend & Database (§3, §5, §6, §7, §8, §13) · ARCHITECTURE.md (§6, §8)                     | PRD Master (§10, §14.2 keputusan)                                        |
| **Klien Supabase & middleware** (F0-11)      | ARCHITECTURE.md (§5.3) · PRD Frontend (§7) · PRD Backend (§6)                                   | —                                                                        |
| **Abstraksi AI & tipe bersama** (F0-12)      | ARCHITECTURE.md (§5.4, §7) · PRD Backend (§1, §10.4)                                            | PRD Frontend (§10)                                                       |
| **Generasi konten & TTS Gemini** (F1-01–04)  | PRD Backend & Database (§2, §10, §13.2) · ARCHITECTURE.md (§2.2, §8 "Akurasi"/"Gemini"/"Audio") | PRD Master (§7.3 strategi akurasi, §9.1) · PRD Aset Desain (prompt aset) |
| **Auth & protected routes** (F1-05–06)       | PRD Frontend (§2.2, §7.2, §1.3) · PRD Backend (§6.1)                                            | ARCHITECTURE.md (§5.2)                                                   |
| **Server Actions sesi & mutasi** (F1-07–08)  | PRD Backend & Database (§9, §7, §8) · ARCHITECTURE.md (§8 "Server-authoritative")               | PRD Frontend (§4.7)                                                      |
| **State management sesi** (F1-09)            | PRD Frontend (§6) · ARCHITECTURE.md (§5.3)                                                      | —                                                                        |
| **Tipe soal & flow sesi** (F1-10–12)         | PRD Frontend (§4, §3.1, §5.2, §5.4)                                                             | PRD Backend (§9 `submitAnswer`)                                          |
| **Gamifikasi UI & unlock** (F1-13–14)        | PRD Frontend (§3, §2.3) · PRD Backend (§7)                                                      | PRD Master (§6 konsep gamifikasi)                                        |
| **UI mobile-first & halaman** (F1-15–20)     | PRD Frontend (§2, §3, §8, §9) · PRD Aset Desain (token visual, tema)                            | ARCHITECTURE.md (§4)                                                     |
| **Maskot & animasi** (F1-21)                 | PRD Frontend (§5.1, §5.3) · PRD Aset Desain (maskot Galuh/Anang, state)                         | ARCHITECTURE.md (§8 "Animasi")                                           |
| **Transparansi validasi & lapor** (F1-22–23) | PRD Frontend (§3.2) · PRD Backend (§2.1, §3.10, §9, §12) · ARCHITECTURE.md (§8 "Transparansi")  | PRD Master (§4.3 guardrail, §7.3)                                        |

> **Catatan lintas-area (selalu relevan):** untuk task apa pun yang menyentuh **kosakata/konten Banjar**, sertakan catatan akurasi dari PRD Master §7.3 & ARCHITECTURE §8 — _jangan mengarang kosakata, tandai bila tidak yakin._ Untuk task apa pun yang **menampilkan konten ke pengguna**, sertakan aturan transparansi `ValidationBadge`.

---

_Dokumen ini adalah panduan eksekusi turunan dari PRD Bapandir. Untuk konflik prinsip/arah → PRD Master menang; untuk detail teknis → PRD domain terkait menang. Setiap kosakata Banjar yang muncul dalam contoh bersifat ilustratif dan harus divalidasi._
