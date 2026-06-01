---
name: prd-frontend
description: >
  Muat saat mengerjakan task yang menyentuh komponen React/Next.js, tipe soal, state
  management (Zustand), animasi (Motion/Rive/Lottie), audio player, routing App Router,
  atau aksesibilitas mobile-first. Contoh task: F1-09, F1-10, F1-11, F1-12, F1-13,
  F1-15, F1-17, F1-18, F1-21, F1-22.
---

# PRD Frontend — Bapandir

> **Lapisan Frontend (UI/UX, Gamifikasi, Animasi & Audio)** untuk web app pembelajaran bahasa Banjar bergaya Duolingo, mobile-first.

| Atribut          | Keterangan                                                                                                                                               |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Nama Produk**  | Bapandir                                                                                                                                                 |
| **Tipe Dokumen** | PRD Turunan — Frontend                                                                                                                                   |
| **Versi**        | v1.0                                                                                                                                                     |
| **Tanggal**      | 2026-05-29                                                                                                                                               |
| **Mengacu pada** | PRD Master Bapandir v1.1 (AI-first) · PRD Backend & Database v1.0                                                                                        |
| **Pemilik**      | Senior Frontend Engineer                                                                                                                                 |
| **Tech Stack**   | Next.js (App Router) · TypeScript · Tailwind CSS · Motion · react-lottie-player / Rive · Zustand · Supabase Client · Google Gen AI SDK (`@google/genai`) |
| **Audiens**      | Frontend, desain, backend (kontrak API), QA, pemilik produk                                                                                              |

> **⚠️ Catatan keselarasan (WAJIB DIBACA):**
> Dokumen ini turunan dari **PRD Master v1.1 (AI-first)** dan **PRD Backend v1.0**. Prinsip yang mengikat frontend:
>
> - **Transparansi validasi adalah guardrail, bukan fitur opsional.** Frontend **selalu** menampilkan `validation_status` tiap item (`ai_generated` / `flagged` / `human_validated`). Tidak boleh ada konten AI yang tampil seolah pasti benar (PRD Master §4.3).
> - **Server-authoritative.** Kebenaran jawaban, XP, streak, hearts, dan SRS **dihitung di server** (PRD Backend §7). Frontend hanya menampilkan & melakukan _optimistic update_ yang direkonsiliasi dengan respons server.
> - **Audio = TTS AI** yang sudah digenerasi & disimpan di Storage (PRD Backend §5). Frontend memutar dari **signed URL**, **bukan** memanggil Gemini per-request.
> - **Mobile-first**, web app (PWA-ready), bukan native.
> - Jika ada konflik prinsip/arah → **PRD Master menang**. Untuk detail teknis frontend → dokumen ini menang.

---

## Daftar Isi

1. [Arsitektur Frontend](#1-arsitektur-frontend)
2. [Daftar Halaman / Route](#2-daftar-halaman--route)
3. [Komponen UI Utama](#3-komponen-ui-utama)
4. [Sistem Tipe Soal](#4-sistem-tipe-soal)
5. [Integrasi Animasi & Audio](#5-integrasi-animasi--audio)
6. [State Management (Zustand)](#6-state-management-zustand)
7. [Integrasi Supabase di Frontend](#7-integrasi-supabase-di-frontend)
8. [Strategi Mobile-First & Performa](#8-strategi-mobile-first--performa)
9. [Aksesibilitas](#9-aksesibilitas)
10. [Daftar Dependency](#10-daftar-dependency)
11. [Lampiran](#11-lampiran)

---

## 1. Arsitektur Frontend

### 1.1 Prinsip Arsitektur

- **Server-first, hydrate seperlunya.** Halaman pembungkus (layout, peta level, profil, leaderboard) dirender sebagai **Server Component** untuk fetch data awal cepat & SEO-friendly. Hanya bagian interaktif (sesi soal, gamifikasi live, animasi) yang menjadi **Client Component**.
- **Pemisahan tegas tiga layer:** UI (komponen presentasional) — Logic (hooks & Zustand store) — Data (Supabase client + Server Actions). Komponen UI tidak memanggil Supabase langsung; ia menerima data via props atau hook.
- **Server-authoritative selalu menang.** State gamifikasi lokal (Zustand) bersifat sementara untuk responsivitas UI; nilai final selalu berasal dari respons Server Action backend.
- **Transparansi validasi melekat pada data.** Setiap entitas konten (vocab/question) membawa `validation_status`. Komponen yang menampilkannya **wajib** menampilkan indikator status (lihat §3 `ValidationBadge`).

### 1.2 Struktur Folder (Next.js App Router)

```
bapandir-web/
├── app/
│   ├── (marketing)/                # grup rute publik tanpa auth
│   │   ├── onboarding/
│   │   │   └── page.tsx            # Server Component (statis + sedikit interaktif)
│   │   └── layout.tsx
│   ├── (auth)/                      # grup rute auth
│   │   ├── login/page.tsx
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (app)/                       # grup rute terproteksi (butuh sesi)
│   │   ├── layout.tsx              # cek sesi → redirect; render shell + nav bawah
│   │   ├── home/page.tsx           # Peta Level (Server Component)
│   │   ├── lesson/
│   │   │   └── [lessonId]/page.tsx # Sesi soal (Client Component dominan)
│   │   ├── result/
│   │   │   └── [lessonId]/page.tsx # Hasil sesi
│   │   ├── review/page.tsx
│   │   ├── vocabulary/page.tsx
│   │   ├── profile/page.tsx
│   │   ├── leaderboard/page.tsx
│   │   └── settings/page.tsx
│   ├── api/                         # Route Handlers (jika perlu proxy/edge)
│   ├── globals.css
│   └── layout.tsx                   # Root layout, font, providers
├── components/
│   ├── ui/                          # primitif presentasional (Button, Card, Badge...)
│   ├── lesson/                      # kartu soal, tombol jawaban, feedback modal
│   ├── gamification/                # XPBar, HeartsDisplay, StreakCounter
│   ├── character/                   # MascotPlayer + state machine
│   ├── validation/                  # ValidationBadge, FlagContentButton
│   └── layout/                      # BottomNav, AppShell, Skeletons
├── lib/
│   ├── supabase/                    # client.ts (browser), server.ts (RSC), middleware.ts
│   ├── actions/                     # wrapper pemanggil Server Actions backend
│   ├── ai/                          # helper Gemini sisi client (fase lanjut saja)
│   └── utils/                       # formatter, mapper status validasi, dll
├── stores/                          # Zustand stores
│   ├── sessionStore.ts
│   ├── userProgressStore.ts
│   ├── audioStore.ts
│   └── uiStore.ts
├── hooks/                           # useHearts, useMascotState, useAudioPlayer...
├── types/                           # tipe bersama (selaras kontrak backend)
├── public/
│   ├── animations/                  # aset Lottie/Rive (lazy-loaded)
│   └── icons/
├── middleware.ts                    # refresh sesi Supabase + guard rute
└── tailwind.config.ts
```

### 1.3 Strategi Rendering per Halaman

| Halaman           | Strategi                                                  | Alasan                                                                                       |
| ----------------- | --------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Onboarding        | **Server Component** + island kecil                       | Konten sebagian besar statis; interaksi pemilihan motivasi diisolasi ke komponen klien kecil |
| Login / Register  | **Client Component**                                      | Form interaktif, validasi langsung, panggilan Supabase Auth dari browser                     |
| Home / Peta Level | **Server Component** (fetch awal) + node interaktif klien | Data path & progres di-fetch di server (cepat, aman RLS); animasi node = klien               |
| Sesi Soal         | **Client Component** dominan                              | Sangat interaktif: timer, animasi, audio, state soal real-time                               |
| Hasil Sesi        | **Client Component**                                      | Animasi recap (count-up XP, streak) butuh state klien                                        |
| Review / Kosakata | **Server Component** (list) + filter klien                | List besar lebih efisien di server; filter/sort di klien                                     |
| Profil            | **Server Component**                                      | Data statistik, sedikit interaksi                                                            |
| Leaderboard       | **Server Component** + subscription klien (opsional)      | Fetch awal di server; update live via Realtime di klien (Fase 3)                             |
| Pengaturan        | **Client Component**                                      | Banyak toggle & form                                                                         |

**Pedoman umum:** gunakan Server Component sebagai default. Naik ke Client Component hanya bila butuh `useState`/`useEffect`, event handler, akses `window`/audio, atau animasi berbasis state. Fetch data milik-pengguna sebaiknya di Server Component (memanfaatkan RLS + sesi server) lalu diturunkan sebagai props.

---

## 2. Daftar Halaman / Route

### 2.1 Onboarding — `/onboarding`

- **Tujuan:** Sambutan, perkenalan maskot, pemilihan motivasi belajar (F1), CTA daftar/masuk.
- **Komponen utama:** `OnboardingCarousel`, `MotivationPicker`, `MascotPlayer` (state `welcome`), `Button`.
- **Data dibutuhkan:** Statis (copy onboarding). Pilihan motivasi disimpan sementara di `uiStore`/localStorage → dikirim ke `profiles.motivation` saat register sukses.

### 2.2 Login / Register — `/login`, `/register`

- **Tujuan:** Autentikasi via Supabase Auth (email/password + opsi sosial).
- **Komponen utama:** `AuthForm`, input validasi (Zod sisi klien), tombol sosial, link reset password.
- **Data dibutuhkan:** Tidak ada pra-render; interaksi langsung ke Supabase Auth. Setelah sukses → trigger backend membuat baris `profiles/user_xp/streaks/hearts` (PRD Backend §6.1) → redirect ke `/home`.

### 2.3 Home / Peta Level — `/home`

- **Tujuan:** Jalur belajar visual bertema sungai/pasar terapung; node lesson terurut & terkunci; ringkasan XP/streak/hearts di header.
- **Komponen utama:** `LevelPath` (jalur sungai), `LessonNode` (locked/available/completed), `TopBar` (`StreakCounter`, `HeartsDisplay`, total XP), `BottomNav`.
- **Data dibutuhkan:** `getCoursePath(courseId)` → units + lessons + status unlock + progres pengguna (PRD Backend §9). Header gamifikasi dari store yang dihidrasi data server.

### 2.4 Sesi Soal — `/lesson/[lessonId]`

- **Tujuan:** Inti aplikasi. Menjalankan urutan soal satu pelajaran, mengelola hearts, mengumpulkan jawaban, memicu animasi & audio.
- **Komponen utama:** `LessonHeader` (progress bar soal, tombol keluar, `HeartsDisplay`), `QuestionRenderer` (memilih kartu per tipe soal), `AnswerFeedbackModal`, `MascotPlayer`, `ValidationBadge`, `FlagContentButton`, `AudioPlayerMini`.
- **Data dibutuhkan:** `getLesson(lessonId)` → lesson + questions + answer_options + `validation_status` tiap item + **signed audio URL** (PRD Backend §9). Submit per soal via `submitAnswer`.

### 2.5 Hasil Sesi — `/result/[lessonId]`

- **Tujuan:** Recap performa: XP didapat, streak baru, akurasi, badge yang terbuka.
- **Komponen utama:** `ResultSummary` (count-up XP), `StreakCelebration`, `AccuracyRing`, `AchievementUnlockedToast`, `MascotPlayer` (state `celebrate`).
- **Data dibutuhkan:** Hasil dari `completeLesson(lessonId, accuracy)` → `xpGained`, `newStreak`, `unlockedAchievements[]` (PRD Backend §9).

### 2.6 Review / Kosakata — `/review`, `/vocabulary`

- **Tujuan:** `/review` = sesi penguatan kosakata jatuh tempo (SRS, F16). `/vocabulary` = daftar kata yang sudah dipelajari, dengan filter status validasi & dialek.
- **Komponen utama:** `VocabList`, `VocabCard` (Banjar, Indonesia, `ValidationBadge`, label dialek, tombol audio), `FilterBar`, `ReviewSessionLauncher`.
- **Data dibutuhkan:** `/review` → `getReviewSession(limit)` (prioritas `human_validated`). `/vocabulary` → daftar kosakata yang sudah dipelajari pengguna + `validation_status` + `dialect`.

### 2.7 Profil — `/profile`

- **Tujuan:** Statistik belajar, total XP, streak terpanjang, koleksi badge, ringkasan progres.
- **Komponen utama:** `ProfileHeader`, `StatGrid`, `BadgeCollection`, `ProgressChart`.
- **Data dibutuhkan:** `getProfile()` → profil + total XP + streak + badge.

### 2.8 Leaderboard — `/leaderboard`

- **Tujuan:** Papan peringkat mingguan & sepanjang masa (Fase 3).
- **Komponen utama:** `LeaderboardTabs` (weekly / all-time), `RankRow`, `SelfRankSticky`.
- **Data dibutuhkan:** `getLeaderboard(scope, limit, offset)`. Update live opsional via Realtime subscription.

### 2.9 Pengaturan — `/settings`

- **Tujuan:** Preferensi akun, notifikasi pengingat streak, zona waktu (memengaruhi reset streak), audio, logout.
- **Komponen utama:** `SettingsSection`, `Toggle`, `TimezoneSelect`, `Button` (logout).
- **Data dibutuhkan:** Profil + preferensi; zona waktu dikirim ke `streaks.timezone` (PRD Backend §7.2).

---

## 3. Komponen UI Utama

| Komponen                 | Deskripsi                                                      | Props utama                                | State dikelola            | Kondisi render                                                  |
| ------------------------ | -------------------------------------------------------------- | ------------------------------------------ | ------------------------- | --------------------------------------------------------------- |
| `QuestionCard` (wrapper) | Pembungkus kartu soal; mendelegasikan ke sub-komponen per tipe | `question`, `onAnswer`, `disabled`         | — (presentasional)        | Selalu di layar soal; memilih sub-tipe berdasar `question.type` |
| `AnswerButton`           | Tombol pilihan jawaban dengan empat state visual               | `label`, `state`, `onClick`, `vocabId?`    | — (state dari parent)     | `default` / `selected` / `correct` / `wrong`                    |
| `XPBar`                  | Progress bar XP / progres soal dalam sesi                      | `current`, `total`, `variant`              | —                         | Header sesi; animasi lebar via Motion                           |
| `HeartsDisplay`          | Menampilkan hearts tersisa + waktu refill berikutnya           | `hearts`, `maxHearts`, `nextRefillAt`      | timer countdown lokal     | Sesi soal & TopBar Home                                         |
| `StreakCounter`          | Penghitung streak + animasi api                                | `currentStreak`, `isActiveToday`           | —                         | TopBar & hasil sesi                                             |
| `AnswerFeedbackModal`    | Sheet feedback benar/salah + jawaban benar + lanjut            | `isCorrect`, `correctAnswer`, `onContinue` | —                         | Muncul setelah `submitAnswer` mengembalikan hasil               |
| `MascotPlayer`           | Pemutar animasi maskot (Galuh/Anang) dengan state machine      | `state`, `loop?`                           | state animasi internal    | Onboarding, sesi soal, hasil                                    |
| `ValidationBadge`        | **Indikator transparansi status validasi konten**              | `status`, `confidence?`, `size?`           | tooltip terbuka/tutup     | Di kartu soal, VocabCard — wajib bila ada konten bahasa         |
| `FlagContentButton`      | Tombol lapor konten keliru (F18)                               | `vocabId?`, `questionId?`                  | modal alasan terbuka      | Di sudut kartu soal & VocabCard                                 |
| `AudioPlayerMini`        | Pemutar audio TTS dengan ikon speaker + state loading/error    | `audioUrl`, `autoPlay?`                    | playing / loading / error | Tipe soal `listen_choose` & VocabCard                           |
| `LessonNode`             | Node lesson di peta level                                      | `status`, `title`, `onPress`               | —                         | Peta Home; `locked` non-aktif                                   |

### 3.1 `AnswerButton` — State Visual

| State      | Pemicu                  | Tampilan                                             |
| ---------- | ----------------------- | ---------------------------------------------------- |
| `default`  | Belum dipilih           | Netral, border tipis                                 |
| `selected` | Dipilih, sebelum submit | Highlight warna brand (aksen sasirangan)             |
| `correct`  | Server konfirmasi benar | Hijau + ikon centang + getaran halus maskot senang   |
| `wrong`    | Server konfirmasi salah | Merah + ikon silang; tombol benar di-highlight hijau |

> **Penting:** state `correct`/`wrong` hanya diterapkan **setelah** respons `submitAnswer` dari server (server-authoritative). Untuk responsivitas, `selected` boleh langsung, tetapi penilaian benar/salah menunggu server.

### 3.2 `ValidationBadge` — Transparansi (komponen kritis)

Komponen ini adalah perwujudan guardrail transparansi PRD Master §4.3 & PRD Backend §2.

- **Mapping status → tampilan:**

| `validation_status` | Ikon & label        | Warna        | Tooltip                                                     |
| ------------------- | ------------------- | ------------ | ----------------------------------------------------------- |
| `human_validated`   | ✓ "Tervalidasi"     | Hijau tenang | "Sudah diperiksa & disetujui validator manusia."            |
| `ai_generated`      | ⚡ "Perlu ditinjau" | Amber lembut | "Dibuat AI, belum diperiksa manusia. Mungkin belum akurat." |
| `flagged`           | ⚑ "Dilaporkan"      | Abu-oranye   | "Dilaporkan bermasalah, sedang ditinjau."                   |

- **Desain UX:** badge berukuran kecil & non-intrusif di sudut kartu, **tidak menutupi** area belajar. Detail muncul saat di-tap (tooltip/sheet), bukan teks panjang permanen. Untuk item `ai_generated` dengan `ai_confidence` rendah (<0.5), penanda diberi tekanan visual lebih kuat namun tetap tidak menghalangi alur belajar.
- **Aturan ketat:** komponen ini **tidak boleh disembunyikan** untuk konten `ai_generated`. Tidak ada mode yang membuat konten AI tampak pasti benar.
- **Realtime (opsional):** badge dapat berlangganan perubahan `vocabulary.validation_status` (PRD Backend §11) sehingga berubah `ai_generated → human_validated` tanpa reload.

---

## 4. Sistem Tipe Soal

Setiap tipe soal mengikuti pola seragam: **render → kumpulkan jawaban → validasi awal sisi klien (hanya kelengkapan input) → kirim `submitAnswer` → terima hasil otoritatif server → feedback → transisi**.

> **Prinsip kebenaran:** sisi klien **tidak** menentukan benar/salah final. Validasi klien hanya memastikan input lengkap/format benar (mis. tombol "Periksa" aktif). Penilaian kebenaran dilakukan server (PRD Backend §9 `submitAnswer`).

### 4.1 Multiple Choice (`multiple_choice`)

- **Render:** prompt + 2–4 `AnswerButton`. Bila menguji audio, sertakan `AudioPlayerMini`.
- **Validasi klien:** tombol "Periksa" aktif saat satu opsi dipilih.
- **Submit:** kirim `selectedOptionId`.
- **Feedback:** state `correct`/`wrong` diterapkan dari respons server.

### 4.2 Mencocokkan Pasangan (`match_pairs`)

- **Render:** dua kolom (Banjar ↔ Indonesia) berisi token yang diacak.
- **Interaksi:** tap kiri lalu tap kanan untuk memasangkan; pasangan benar mengunci & memudar.
- **Validasi klien:** "Periksa" aktif saat semua pasangan terisi (atau evaluasi pasangan-demi-pasangan lokal hanya untuk UI; rekap final tetap dikonfirmasi server saat submit).
- **Submit:** kirim daftar pasangan terpilih.

### 4.3 Menyusun Kata (`arrange_words`)

- **Render:** bank kata (token) di bawah, area susun di atas.
- **Interaksi:** tap/drag token ke area; tap token tersusun untuk mengembalikan. (Tap-to-place sebagai jalur utama mobile; drag opsional.)
- **Validasi klien:** "Periksa" aktif saat minimal satu token tersusun.
- **Submit:** kirim `answerText` (kalimat tersusun) → server bandingkan dengan `correct_answer`.

### 4.4 Dengar & Pilih (`listen_choose`)

- **Render:** `AudioPlayerMini` besar (auto-play sekali) + pilihan jawaban seperti multiple choice.
- **Audio:** dari **signed URL** `audio_assets` (TTS AI, sudah tergenerate). **Tidak** memanggil Gemini saat runtime.
- **Fallback:** bila audio gagal dimuat → tampilkan teks Banjar sebagai fallback + ikon error pada player + opsi "coba lagi" (lihat §5.4).
- **Submit:** kirim `selectedOptionId`.

### 4.5 Isian Singkat (`fill_blank`)

- **Render:** kalimat dengan rumpang + input teks (keyboard mobile-friendly, autocapitalize off, autocorrect off agar tidak "memperbaiki" kata Banjar).
- **Validasi klien:** "Periksa" aktif saat input tidak kosong.
- **Submit:** kirim `answerText` → server normalisasi (trim, case-insensitive sesuai aturan backend) lalu bandingkan.

### 4.6 Transisi Antar Soal

Dikelola Motion (lihat §5.2): kartu soal lama keluar (slide+fade), kartu baru masuk. Setelah `AnswerFeedbackModal` ditutup, `sessionStore` memajukan indeks soal dan `QuestionRenderer` me-render tipe berikutnya.

### 4.7 Flow Satu Sesi Pelajaran (Mermaid)

```mermaid
flowchart TD
    A[Masuk /lesson/lessonId] --> B[getLesson: soal + status validasi + audio URL]
    B --> C[Inisialisasi sessionStore: index=0, hearts dari server]
    C --> D[Render QuestionRenderer sesuai type]
    D --> E[ValidationBadge tampil per item]
    E --> F{User isi jawaban}
    F --> G[Tombol Periksa aktif - validasi kelengkapan klien]
    G --> H[submitAnswer ke server - server-authoritative]
    H --> I{isCorrect dari server?}
    I -->|Benar| J[Maskot: senang + XP optimistic + AnswerFeedbackModal benar]
    I -->|Salah| K[Maskot: menyemangati + hearts -1 dari server + modal salah + jawaban benar]
    J --> L{Soal terakhir?}
    K --> M{Hearts = 0?}
    M -->|Ya| N[Sheet kehabisan hearts: jeda - bukan hukuman keras]
    M -->|Tidak| L
    L -->|Belum| O[Transisi Motion ke soal berikutnya] --> D
    L -->|Ya| P[completeLesson: server hitung XP, streak, achievements]
    P --> Q[Redirect /result/lessonId]
    Q --> R[Recap: count-up XP, streak, badge + Maskot celebrate]
    N --> S[Tawarkan tunggu refill / kembali ke Home]
```

---

## 5. Integrasi Animasi & Audio

### 5.1 State Machine Maskot (Galuh/Anang)

Maskot dirender via `MascotPlayer`. State dikelola hook `useMascotState` yang mendengar event sesi (jawaban benar/salah, loading, idle, sesi selesai).

| State       | Pemicu                                        | Loop?             |
| ----------- | --------------------------------------------- | ----------------- |
| `idle`      | Default saat menunggu interaksi               | Ya (halus)        |
| `welcome`   | Onboarding & masuk sesi                       | Tidak → ke `idle` |
| `thinking`  | Loading data / audio sedang dimuat            | Ya                |
| `happy`     | Jawaban benar                                 | Tidak → ke `idle` |
| `encourage` | Jawaban salah (menyemangati, bukan menghukum) | Tidak → ke `idle` |
| `celebrate` | Sesi selesai / lulus pelajaran                | Tidak → ke `idle` |
| `sleepy`    | Hearts habis / sesi dijeda                    | Ya                |

> **Prinsip:** sesuai PRD Master §6, kegagalan harus terasa aman. State `encourage` bernada mendukung, bukan mengejek. Tidak ada animasi yang mempermalukan kesalahan.

#### State Machine Maskot (Mermaid)

```mermaid
stateDiagram-v2
    [*] --> welcome
    welcome --> idle: animasi selesai
    idle --> thinking: mulai load data/audio
    thinking --> idle: load selesai
    idle --> happy: jawaban benar
    idle --> encourage: jawaban salah
    happy --> idle: animasi selesai
    encourage --> idle: animasi selesai
    idle --> sleepy: hearts habis
    sleepy --> idle: hearts terisi / lanjut
    idle --> celebrate: sesi selesai
    celebrate --> idle: animasi selesai
    celebrate --> [*]: keluar sesi
```

### 5.2 Transisi Antar Soal (Motion)

- Gunakan `AnimatePresence` + `motion.div` untuk enter/exit kartu soal: kombinasi `opacity` + `translateX` ringan (~150–200ms). Hindari animasi panjang yang memutus ritme belajar.
- Hormati `prefers-reduced-motion`: turunkan ke cross-fade sederhana atau nonaktifkan translate.

### 5.3 Lazy-Load Aset Lottie/Rive

- Aset animasi maskot di-`dynamic import` dan dimuat **setelah** konten kritis (soal pertama) tampil, agar initial load ringan.
- Gunakan placeholder statis (PNG/SVG maskot) sampai animasi siap; tukar tanpa layout shift.
- `react-lottie-player` di-import dinamis (`next/dynamic`, `ssr: false`) karena bergantung pada `window`.

### 5.4 Integrasi Audio TTS Gemini

- **Sumber:** audio sudah **digenerasi di backend** (TTS AI) dan tersimpan di Supabase Storage; frontend menerima **signed URL** lewat `getLesson` (PRD Backend §5, §9). **Tidak ada** pemanggilan Gemini TTS per-request dari klien — ini menjaga biaya (R4) & latensi.
- **Caching klien:** `audioStore` menyimpan referensi URL & elemen `Audio` yang sudah dimuat per soal agar pemutaran ulang instan.
- **Player mini:** di tipe `listen_choose`, auto-play sekali saat soal muncul; pengguna bisa memutar ulang.
- **Fallback bila audio gagal:**
  1. Tampilkan state `error` pada `AudioPlayerMini` + tombol "putar ulang".
  2. Tampilkan **teks Banjar** sebagai cadangan agar soal tetap bisa dikerjakan.
  3. Catat kegagalan (telemetry) untuk prioritas regenerasi audio di backend.
- **Validasi audio transparan:** jika `audio_assets.validation_status = ai_generated`, `AudioPlayerMini` memunculkan penanda halus bahwa pelafalan belum tervalidasi (selaras R2 & transparansi §3.2).

---

## 6. State Management (Zustand)

### 6.1 Daftar Store

| Store               | Tanggung jawab                                                                                                | Persisten?                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| `sessionStore`      | State sesi soal aktif: daftar soal, indeks, jawaban sementara, status per soal, hearts sesi, akurasi berjalan | Tidak (efemeral; reset tiap sesi)            |
| `userProgressStore` | Ringkasan gamifikasi untuk UI: total XP, current streak, hearts global, badge terbaru                         | Sebagian (hidrasi dari server; cache ringan) |
| `audioStore`        | Cache URL audio & instance `Audio`, status playing/loading per kunci                                          | Tidak                                        |
| `uiStore`           | Preferensi UI sementara: pilihan motivasi onboarding, modal terbuka, toast, `prefers-reduced-motion`          | Sebagian (localStorage untuk preferensi)     |

### 6.2 Zustand vs Supabase — Pembagian Data

| Disimpan di Zustand (UI state)                           | Diambil/ditulis via Supabase / Server Action (sumber kebenaran) |
| -------------------------------------------------------- | --------------------------------------------------------------- |
| Indeks soal, jawaban yang sedang dipilih, animasi maskot | Konten soal, `validation_status`, signed audio URL              |
| Tampilan optimistic XP/hearts saat menjawab              | **Nilai final** XP, streak, hearts, SRS, achievements           |
| Toggle modal, toast, preferensi reduced-motion           | Profil, progres pelajaran, leaderboard                          |

> **Aturan emas:** Zustand menyimpan **representasi UI**, bukan sumber kebenaran gamifikasi. Setiap nilai bernilai-tinggi (XP/streak/hearts) yang ditampilkan optimistic **wajib direkonsiliasi** dengan respons server.

### 6.3 Sinkronisasi & Optimistic Update

- **Saat menjawab soal:** UI segera menandai pilihan & (opsional) menaikkan XP optimistic di `sessionStore`. Setelah `submitAnswer` kembali, terapkan `isCorrect`, `heartsLeft`, `xpGained` **otoritatif** — bila berbeda dari optimistic, koreksi tampilan tanpa hentakan (animasi penyesuaian halus).
- **Saat menyelesaikan pelajaran:** `completeLesson` mengembalikan `xpGained`, `newStreak`, `unlockedAchievements[]`. `userProgressStore` diperbarui dari nilai server ini, lalu halaman hasil membacanya.
- **Kegagalan jaringan:** bila submit gagal, batalkan optimistic update, tampilkan toast "coba lagi", jangan kunci sesi.
- **Hidrasi awal:** `userProgressStore` diisi dari data Server Component saat masuk `(app)/layout` agar TopBar langsung akurat.

---

## 7. Integrasi Supabase di Frontend

### 7.1 Pola Data Fetching

- **Server Component (default):** gunakan Supabase **server client** (`lib/supabase/server.ts`) untuk fetch data milik-pengguna & konten kurikulum saat render (Home, Profil, Review list, Leaderboard awal). Aman karena RLS + sesi server.
- **Server Actions (mutasi):** semua mutasi gamifikasi & submit jawaban memanggil **Server Action backend** (`submitAnswer`, `completeLesson`, `flagContent`, dll. — PRD Backend §9), bukan menulis tabel langsung dari klien (mutasi nilai dilarang dari klien, PRD Backend §6.2).
- **Client Component:** gunakan Supabase **browser client** (`lib/supabase/client.ts`) hanya untuk Auth & subscription Realtime.

### 7.2 Penanganan Auth State

- **`middleware.ts`** me-refresh sesi Supabase tiap request & melindungi grup rute `(app)` — tanpa sesi → redirect ke `/login`.
- **Layout `(app)`** memverifikasi sesi server-side sebelum render shell.
- **Setelah login** → redirect ke `/home`; **logout** → bersihkan store & redirect ke `/onboarding`/`/login`.
- Pilihan motivasi onboarding (di `uiStore`/localStorage) dikirim ke `profiles.motivation` segera setelah akun terbentuk.

### 7.3 Realtime Subscription

Selaras PRD Backend §11 (Realtime tidak dipakai untuk gamifikasi inti MVP):

| Penggunaan                    | Kapan                                         | Channel                                                                          |
| ----------------------------- | --------------------------------------------- | -------------------------------------------------------------------------------- |
| **Status validasi live**      | Vocab/soal yang sedang dilihat berubah status | subscribe `vocabulary.validation_status` → update `ValidationBadge` tanpa reload |
| **Leaderboard live** (Fase 3) | Halaman leaderboard terbuka                   | subscribe agregat XP mingguan (throttled)                                        |

Subscription dibatasi RLS; berhenti (unsubscribe) saat komponen unmount.

---

## 8. Strategi Mobile-First & Performa

### 8.1 Breakpoint & Filosofi Responsive

- **Mobile-first:** gaya dasar untuk layar kecil; perbesar dengan prefix Tailwind ke atas.
- Breakpoint Tailwind yang dipakai: `sm` (640px), `md` (768px), `lg` (1024px). Mayoritas layout sesi soal dioptimalkan untuk lebar ~360–430px (smartphone umum). Pada `lg+`, layout dibatasi lebar maksimum (mis. `max-w-md` di tengah) agar pengalaman tetap fokus & tidak melar.
- Area sentuh & tombol mengikuti ergonomi ibu jari (aksi utama di bagian bawah layar bila memungkinkan).

### 8.2 Optimasi Gambar & Aset

- Gunakan `next/image` untuk ilustrasi/ornamen (sasirangan, bekantan, dll.) dengan `sizes` responsif & format modern.
- Aset Lottie/Rive di-lazy-load (§5.3); animasi besar tidak masuk initial bundle.

### 8.3 Code Splitting & Dynamic Import

- `MascotPlayer`, modal berat, dan halaman non-kritis di-`next/dynamic`.
- Komponen yang butuh `window`/audio di-import `ssr: false`.

### 8.4 Loading States & Skeleton

- Skeleton untuk peta level, list kosakata, leaderboard, dan kartu soal saat fetch.
- Maskot state `thinking` sebagai indikator loading yang ramah saat menyiapkan sesi/audio.
- Hindari layout shift: reservasi ruang untuk badge validasi & audio player.

### 8.5 Offline / PWA (pertimbangan MVP)

- **PWA-ready** (manifest + ikon) agar bisa "Add to Home Screen" — selaras label PWA-ready PRD Master.
- **Service worker** (mis. via `next-pwa`) untuk cache shell aplikasi & aset statis. **Caching penuh konten/audio offline** dan submit offline **bukan** scope MVP (gamifikasi server-authoritative butuh koneksi); cukup pesan ramah saat offline + retry. Penyempurnaan offline ditunda ke fase lanjut.

---

## 9. Aksesibilitas

- **Kontras warna:** target WCAG AA untuk teks & elemen penting; jangan **hanya** mengandalkan warna untuk membedakan benar/salah/status validasi — sertakan ikon + label (mendukung buta warna, sekaligus memperkuat transparansi §3.2).
- **Touch target:** minimal ~44×44px untuk tombol jawaban, audio, dan nav.
- **Keyboard navigation:** komponen game dapat dioperasikan keyboard (fokus terlihat, Enter/Space untuk memilih, urutan fokus logis) untuk pengguna keyboard/switch.
- **Screen reader:** `aria-label` pada tombol ikon (audio, flag), `aria-live` untuk feedback benar/salah & perubahan hearts, label deskriptif pada `ValidationBadge` (mis. "Konten dibuat AI, belum divalidasi").
- **Audio bukan satu-satunya kanal:** tipe `listen_choose` menyediakan fallback teks (§5.4) sehingga tetap dapat dikerjakan tanpa audio.
- **Reduced motion:** hormati `prefers-reduced-motion` untuk transisi soal & animasi maskot (§5.2).

---

## 10. Daftar Dependency

| Package                  | Versi (indikatif) | Fungsi                                          | Alasan dipilih                                                                           |
| ------------------------ | ----------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------- |
| `next`                   | ^15.x             | Framework React (App Router, RSC, routing)      | Server Components untuk fetch cepat & aman RLS; sesuai tech stack PRD Master             |
| `react` / `react-dom`    | ^19.x             | Library UI dasar                                | Wajib untuk Next.js                                                                      |
| `typescript`             | ^5.x              | Tipe statis                                     | Keamanan tipe, selaras kontrak backend                                                   |
| `tailwindcss`            | ^3.x              | Utility-first CSS, mobile-first                 | Cepat membangun UI responsif; tech stack resmi                                           |
| `motion`                 | ^11.x             | Animasi & transisi (eks-Framer Motion)          | Transisi antar soal halus; `AnimatePresence`                                             |
| `@rive-app/react-canvas` | ^4.x              | Animasi maskot interaktif (state machine)       | Maskot dengan state machine efisien & ringan                                             |
| `react-lottie-player`    | ^2.x              | Pemutar animasi Lottie                          | Alternatif/komplementer untuk animasi maskot/feedback                                    |
| `zustand`                | ^5.x              | State management ringan                         | Store sesi & progres tanpa boilerplate; cocok efemeral state                             |
| `@supabase/supabase-js`  | ^2.x              | Klien Supabase (Auth, data, Realtime)           | Tech stack resmi; Auth & subscription                                                    |
| `@supabase/ssr`          | ^0.x              | Integrasi sesi Supabase di App Router (cookies) | Auth aman di Server Components & middleware                                              |
| `@google/genai`          | ^1.x              | Google Gen AI SDK (Gemini)                      | Hanya bila ada fitur AI sisi klien (fase lanjut); generasi konten utama tetap di backend |
| `zod`                    | ^3.x              | Validasi skema input                            | Validasi form & input klien selaras backend                                              |
| `lucide-react`           | ^0.x              | Ikon                                            | Ikon konsisten untuk status validasi, audio, nav                                         |
| `next-pwa` (opsional)    | ^5.x              | Service worker / PWA                            | Add-to-home-screen & cache shell (pertimbangan §8.5)                                     |

> Versi bersifat indikatif; finalisasi saat setup. **Catatan:** `@google/genai` di frontend bersifat opsional dan hanya untuk fitur personalisasi fase lanjut — **generasi konten & TTS tetap di backend** (PRD Backend §10) demi biaya & anti-halusinasi.

---

## 11. Lampiran

### 11.1 Keputusan yang Diturunkan dari PRD Master & Backend

- **Transparansi validasi wajib** di UI; `ValidationBadge` tidak boleh disembunyikan untuk konten `ai_generated`.
- **Server-authoritative**: benar/salah, XP, streak, hearts dari server; klien hanya optimistic + rekonsiliasi.
- **Audio dari signed URL** (TTS AI tergenerate), bukan panggil Gemini per-request.
- **Dialek = label** yang ditampilkan sebagai metadata di VocabCard, bukan pemisah jalur belajar.
- **MVP minimal 2 tema, full free** — UI tidak memuat elemen monetisasi di MVP.

### 11.2 Diserahkan ke PRD Lain

- Skema data, kontrak Server Action final, RLS, mekanik server XP/streak/hearts → **PRD Backend & Database**.
- Token visual final, palet sasirangan, desain maskot Galuh/Anang, prompt & gaya aset AI → **PRD Aset Desain**.
- Angka final (XP per jawaban, interval refill hearts, freeze streak) → tuning bersama **PRD Backend**.

### 11.3 Changelog

| Versi | Tanggal    | Perubahan                                                                                                                                                                                                                                                                                              |
| ----- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| v1.0  | 2026-05-29 | Draft awal PRD Frontend, selaras PRD Master v1.1 (AI-first) & PRD Backend v1.0: arsitektur App Router, daftar route, komponen UI (termasuk `ValidationBadge` transparansi), sistem tipe soal, state machine maskot & audio TTS, Zustand, integrasi Supabase, mobile-first & performa, a11y, dependency |

---

_Dokumen ini adalah PRD turunan di bawah PRD Master Bapandir. Untuk konflik prinsip/arah, PRD Master menang; untuk detail teknis frontend, dokumen ini menang. Prinsip non-negotiable: **transparansi status validasi** dan **server-authoritative** demi menjaga kepercayaan terhadap bahasa Banjar sebagai low-resource language._
