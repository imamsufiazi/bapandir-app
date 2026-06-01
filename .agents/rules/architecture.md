---
name: architecture
trigger: always_on
---

# ARCHITECTURE.md — Bapandir

> Orientasi teknis cepat (~5 menit) untuk siapa pun (termasuk AI coding assistant) yang baru masuk proyek. Dokumen ini ringkasan; detail final tetap di PRD (Master v1.1 · Backend & Database v1.1 · Frontend v1.0 · Aset Desain v1.0). **Jika konflik prinsip → PRD Master menang.**

---

## 1. Overview Sistem

**Bapandir** adalah web app pembelajaran bahasa Banjar bergaya Duolingo, _mobile-first_ (PWA-ready), yang mengajar dari bahasa Indonesia. Pengalaman intinya: peta level bergamifikasi (XP, streak, hearts, badge), sesi soal interaktif, maskot beranimasi berbudaya Banjar, dan audio pelafalan. Filosofi produk adalah **AI-first**: kosakata, kalimat, soal, audio (TTS), dan aset visual digenerasi AI (Gemini), lalu **divalidasi manusia secara bertahap** (_validate-as-you-go_).

Secara teknis, frontend adalah **Next.js (App Router)** dengan **React Server Components** sebagai default — halaman pembungkus (peta level, profil, leaderboard) dirender di server untuk fetch cepat & aman RLS, sementara bagian interaktif (sesi soal, animasi, audio) menjadi Client Component. Seluruh data, auth, penyimpanan aset, dan realtime ditangani **Supabase** (PostgreSQL + Auth + Storage + Realtime). Mutasi bernilai (XP/streak/hearts/SRS) berjalan **server-authoritative** lewat Server Actions yang memanggil Postgres function `security definer` — klien tidak pernah dipercaya mengirim nilai final.

Karena bahasa Banjar adalah _low-resource language_ dan AI rawan menghalusinasi, **akurasi adalah prioritas #1**. Strateginya bukan "kurasi sebelum tayang", melainkan **transparansi + guardrail + koreksi**: semua konten tayang dengan `validation_status` yang **selalu** ditampilkan di UI, generasi AI dikawal guardrail prompt + structured output + confidence gating, dan pengguna bisa melaporkan kesalahan. Gemini berjalan **saat produksi konten (batch), bukan per-request pengguna**, demi biaya & latensi.

---

## 2. Diagram Arsitektur

### 2.1 Arsitektur runtime (alur pengguna)

```mermaid
flowchart TD
    Browser["Browser / Client<br/>(Mobile-first PWA)"]

    subgraph Next["Next.js App Router"]
        MW["middleware.ts<br/>(refresh sesi + guard rute)"]
        RSC["Server Components<br/>(fetch awal, RLS-safe)"]
        SA["Server Actions / Route Handlers<br/>(submitAnswer, completeLesson, flagContent)"]
        CC["Client Components<br/>(sesi soal, animasi, audio)"]
    end

    subgraph Supabase["Supabase"]
        Auth["Auth (JWT, auth.uid)"]
        DB[("PostgreSQL + RLS<br/>kurikulum, progres,<br/>XP/streak/hearts, SRS,<br/>validation_status")]
        Storage["Storage (private)<br/>audio TTS, ilustrasi, .riv/.json"]
        RT["Realtime<br/>status validasi live,<br/>leaderboard (Fase 3)"]
    end

    Browser --> MW --> RSC
    Browser --> CC
    RSC --> Auth
    RSC --> DB
    CC -->|mutasi| SA
    CC -->|Auth & subscribe| Auth
    CC -->|subscribe| RT
    SA -->|security definer / service_role| DB
    SA --> Storage
    RT --> DB
```

### 2.2 Alur generate konten AI (batch, di luar request pengguna)

```mermaid
flowchart LR
    Job["Worker / Job produksi konten"]
    Gem["Google Gemini<br/>(@google/genai)"]
    Guard["Guardrail:<br/>systemPrompt anti-halusinasi<br/>+ responseSchema (JSON)<br/>+ Zod safeParse"]
    DB[("PostgreSQL<br/>vocabulary / questions<br/>status = ai_generated")]
    St["Storage (bucket audio)"]

    Job -->|generate vocab/soal| Gem
    Gem --> Guard
    Guard -->|valid + ai_confidence + ai_notes| DB
    Job -->|TTS audio Banjar| Gem
    Gem -->|file audio| St
    St -.->|storage_path| DB
```

### 2.3 Alur TTS audio (saat pengguna belajar)

```mermaid
sequenceDiagram
    participant C as Client (sesi soal)
    participant S as Server (RSC / Action)
    participant DB as PostgreSQL
    participant St as Storage (private)

    C->>S: minta data soal
    S->>DB: ambil question + audio_assets.storage_path
    S->>St: buat signed URL (berdurasi)
    S-->>C: soal + signed audio URL + validation_status
    C->>C: putar audio dari signed URL (audioStore cache)
    Note over C: TIDAK memanggil Gemini per-request.<br/>Jika audio gagal → fallback teks Banjar.
```

---

## 3. Keputusan Teknis Utama (ADR Ringkas)

| Keputusan                 | Pilihan                                                         | Alasan                                                                                                                                  | Alternatif ditolak                                                                                          |
| ------------------------- | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| BaaS / database           | **Supabase** (PostgreSQL, Auth, Storage, Realtime)              | PostgreSQL relasional + RLS cocok untuk kurikulum & RBAC validator; satu vendor untuk auth/db/storage/realtime; SQL & migrasi versioned | **Firebase** (NoSQL kurang pas untuk relasi kurikulum & query relasional/agregat leaderboard)               |
| Sumber konten             | **AI-first (Gemini) + validasi bertahap**                       | Banjar low-resource; tidak ada dataset terkurasi siap pakai; manusia memvalidasi, bukan menyusun dari nol                               | Kurasi penutur asli sebelum tayang (lambat, tidak skalabel untuk MVP)                                       |
| Eksekusi AI               | **Batch saat produksi konten**                                  | Biaya terprediksi (R4) + latensi rendah; hasil di-cache di DB/Storage                                                                   | Generasi per-request pengguna (mahal, lambat, rawan halusinasi runtime)                                     |
| Maskot utama              | **Rive (.riv)**                                                 | State machine native + trigger runtime (cocok `useMascotState`: idle/happy/encourage/…); ringan & interaktif                            | **Lottie saja** (tak punya state machine; ganti segmen manual, kurang interaktif)                           |
| Animasi dekoratif         | **Lottie (react-lottie-player)**                                | Loop/satu-arah sederhana (konfetti, lentera streak, count-up, unlock badge); workflow AE→Bodymovin matang                               | Rive untuk semua (overkill untuk aset non-interaktif)                                                       |
| State management          | **Zustand**                                                     | Ringan, tanpa boilerplate; pas untuk efemeral UI state (sesi soal, optimistic update)                                                   | **Redux** (boilerplate berat); **Context** (re-render & tak ergonomis untuk state sesi yang sering berubah) |
| Otoritas nilai gamifikasi | **Server-authoritative** (Postgres function `security definer`) | Cegah manipulasi klien atas XP/streak/hearts/SRS; satu sumber kebenaran                                                                 | Hitung di klien lalu kirim nilai (mudah dicurangi)                                                          |
| Rendering default         | **Server Component dulu**, Client seperlunya                    | Fetch awal cepat & aman RLS, SEO; client hanya saat butuh state/event/audio/animasi                                                     | All-client SPA (bundle besar, fetch lambat, RLS kurang termanfaatkan)                                       |
| Transparansi konten       | **`validation_status` wajib tampil**                            | Guardrail kepercayaan; tak boleh ada konten AI menyamar pasti benar (PRD Master §4.3)                                                   | Sembunyikan status (melanggar prinsip inti)                                                                 |
| Abstraksi vendor          | **Bungkus di `lib/ai/*` & `lib/db/*`**                          | Kurangi lock-in; mudah ganti model/vendor (R9)                                                                                          | Panggil SDK langsung tersebar di kode                                                                       |

---

## 4. Struktur Folder (Next.js App Router)

```
bapandir-web/
├── app/
│   ├── (marketing)/              # rute publik tanpa auth
│   │   ├── onboarding/page.tsx   # Server Component + island kecil (MotivationPicker)
│   │   └── layout.tsx
│   ├── (auth)/                   # rute auth
│   │   ├── login/page.tsx        # Client (form + Supabase Auth)
│   │   ├── register/page.tsx
│   │   └── layout.tsx
│   ├── (app)/                    # rute terproteksi (butuh sesi)
│   │   ├── layout.tsx            # verifikasi sesi server-side; render shell + BottomNav; hidrasi userProgressStore
│   │   ├── home/page.tsx         # Peta Level — Server Component (fetch path & progres)
│   │   ├── lesson/[lessonId]/page.tsx   # Sesi soal — Client dominan
│   │   ├── result/[lessonId]/page.tsx   # Hasil sesi — Client (recap animasi)
│   │   ├── review/page.tsx       # SRS review
│   │   ├── vocabulary/page.tsx   # daftar kosakata + ValidationBadge
│   │   ├── profile/page.tsx
│   │   ├── leaderboard/page.tsx  # Server fetch + subscribe (Fase 3)
│   │   └── settings/page.tsx
│   ├── api/                      # Route Handlers (proxy/edge bila perlu)
│   ├── globals.css
│   └── layout.tsx                # root layout: font, providers
├── components/
│   ├── ui/                       # primitif presentasional (Button, Card, Badge)
│   ├── lesson/                   # kartu soal, tombol jawaban, feedback modal
│   ├── gamification/             # XPBar, HeartsDisplay, StreakCounter
│   ├── character/                # MascotPlayer (Rive) + state machine
│   ├── validation/               # ValidationBadge, FlagContentButton  ← elemen identitas, wajib tampil
│   └── layout/                   # BottomNav, AppShell, Skeletons
├── lib/
│   ├── supabase/                 # client.ts (browser) · server.ts (RSC) · middleware.ts
│   ├── actions/                  # wrapper pemanggil Server Actions backend (mutasi)
│   ├── ai/                       # helper Gemini (gemini.ts) — abstraksi vendor; klien-side fase lanjut saja
│   └── utils/                    # formatter, mapper status validasi
├── stores/                       # Zustand: sessionStore, userProgressStore, audioStore, uiStore
├── hooks/                        # useHearts, useMascotState, useAudioPlayer, …
├── types/                        # tipe bersama, selaras kontrak backend
├── public/
│   ├── animations/               # .riv (Rive) & .json (Lottie) — lazy-loaded
│   └── icons/                    # SVG icon set + poster statis (reduced-motion)
├── supabase/
│   └── migrations/               # *.sql versioned (Supabase CLI)
├── middleware.ts                 # refresh sesi Supabase + guard rute (app)
└── tailwind.config.ts
```

---

## 5. Konvensi & Aturan Koding

### 5.1 Naming convention

| Hal               | Konvensi                           | Contoh                                           |
| ----------------- | ---------------------------------- | ------------------------------------------------ |
| Komponen React    | `PascalCase`                       | `ValidationBadge`, `MascotPlayer`                |
| File komponen     | `PascalCase.tsx`                   | `XPBar.tsx`                                      |
| Hook              | `camelCase` prefix `use`           | `useMascotState.ts`                              |
| Store Zustand     | `camelCase` + sufiks `Store`       | `sessionStore.ts`                                |
| Server Action     | `camelCase` verba                  | `submitAnswer`, `completeLesson`, `flagContent`  |
| Variabel/fungsi   | `camelCase`                        | `xpGained`, `heartsLeft`                         |
| Tabel & kolom DB  | `snake_case` (jamak utk tabel)     | `user_lesson_progress`, `validation_status`      |
| Postgres function | `snake_case`                       | `award_xp`, `get_hearts`, `update_srs`           |
| Enum DB           | `snake_case`                       | `validation_status`, `audio_source`              |
| Aset              | `kategori_subjek_varian_state.ext` | `char_galuh_idle.riv`, `validation_badge_ai.svg` |

### 5.2 Server vs Client Component

- **Default = Server Component.** Naik ke Client (`"use client"`) **hanya** bila butuh `useState`/`useEffect`, event handler, akses `window`/`Audio`, atau animasi berbasis state.
- **Server** untuk: layout, peta level, profil, daftar review/kosakata, fetch awal leaderboard.
- **Client** untuk: login/register (form), sesi soal, hasil sesi, settings, MascotPlayer, AudioPlayer.
- Fetch data milik-pengguna sebaiknya di Server Component (RLS + sesi server), lalu turunkan via props.

### 5.3 Pola data fetching

| Konteks              | Cara                                            | Catatan                                                 |
| -------------------- | ----------------------------------------------- | ------------------------------------------------------- |
| Baca (render awal)   | Supabase **server client** di Server Component  | aman RLS + sesi server                                  |
| Mutasi (semua nilai) | **Server Action backend** (`lib/actions/*`)     | klien **tidak** menulis tabel nilai langsung            |
| Auth & Realtime      | Supabase **browser client** di Client Component | subscribe `validation_status`; unsubscribe saat unmount |
| Optimistic UI        | Zustand `sessionStore`                          | **wajib direkonsiliasi** dengan respons server          |

> Aturan emas: Zustand menyimpan **representasi UI**, bukan sumber kebenaran. XP/streak/hearts final selalu dari server.

### 5.4 Konvensi TypeScript

- **`strict` mode wajib aktif.** Hindari `any`; gunakan `unknown` + penyempitan tipe bila perlu.
- **`interface`** untuk bentuk objek/props yang bisa diperluas; **`type`** untuk union, tuple, mapped, alias.
- Tipe bersama (selaras kontrak backend) hidup di `types/`; jangan duplikasi shape DB.
- **Zod** untuk validasi input form (klien) dan input Server Action (server) — skema selaras antar layer.
- Parsing output Gemini lewat `safeParse` Zod sebelum dipercaya.

---

## 6. Environment Variables

> Nama saja, tanpa nilai. `NEXT_PUBLIC_*` boleh terekspos ke klien; sisanya **server-only** (jangan pernah bocor ke klien).

| Variabel                        | Skop            | Keterangan                                                              |
| ------------------------------- | --------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | klien           | URL project Supabase                                                    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | klien           | Anon key (akses dibatasi RLS)                                           |
| `SUPABASE_SERVICE_ROLE_KEY`     | **server-only** | Service role untuk mutasi `security definer` / job. **Jangan** ke klien |
| `GEMINI_API_KEY`                | **server-only** | Google Gen AI SDK; hanya dipakai job/server                             |
| `GEMINI_TEXT_MODEL`             | server          | Nama model teks (mis. `gemini-2.0-flash`)                               |
| `GEMINI_TTS_MODEL`              | server          | Model TTS audio Banjar                                                  |
| `GEMINI_DAILY_TOKEN_BUDGET`     | server          | Plafon token harian; job berhenti saat tercapai (R4)                    |
| `GEMINI_DAILY_TTS_BUDGET`       | server          | Plafon jumlah TTS harian                                                |
| `SUPABASE_AUDIO_BUCKET`         | server          | Nama bucket audio privat (mis. `audio`)                                 |
| `SIGNED_URL_TTL_SECONDS`        | server          | Durasi signed URL aset privat                                           |
| `HEART_REFILL_MINUTES`          | server          | Interval regenerasi 1 heart (mis. `30`)                                 |
| `NEXT_PUBLIC_APP_URL`           | klien           | Base URL app (redirect auth, dsb)                                       |

---

## 7. Integrasi Pihak Ketiga

| Service                 | Fungsi                                                     | SDK / Library                            | Catatan penting                                                                                                |
| ----------------------- | ---------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| **Supabase**            | Auth, PostgreSQL, Storage, Realtime                        | `@supabase/supabase-js`, `@supabase/ssr` | `ssr` untuk sesi cookie di RSC + middleware; **RLS wajib aktif**; service role server-only                     |
| **Google Gemini**       | Generasi kosakata/soal + TTS + personalisasi (fase lanjut) | `@google/genai`                          | Jalan di **job/server**, bukan per-request; structured output (`responseSchema`); dibungkus `lib/ai/gemini.ts` |
| **Rive**                | Maskot interaktif (state machine)                          | `@rive-app/react-canvas`                 | State/trigger sesuai kontrak `useMascotState`; sediakan poster statis utk reduced-motion                       |
| **Lottie**              | Animasi dekoratif (konfetti, streak, count-up, unlock)     | `react-lottie-player`                    | `dynamic import` `ssr:false`, lazy-load; poster statis utk reduced-motion                                      |
| **Motion**              | Transisi antar soal & UI                                   | `motion` (eks-Framer Motion)             | `AnimatePresence`; hormati `prefers-reduced-motion`                                                            |
| **Zod**                 | Validasi skema input & output AI                           | `zod`                                    | Form klien + Server Action + parsing Gemini                                                                    |
| **Lucide**              | Ikon UI                                                    | `lucide-react`                           | Ikon status validasi, audio, navigasi                                                                          |
| **next/image**          | Optimasi ilustrasi/ornamen                                 | bawaan Next.js                           | `sizes` responsif, format modern (WebP)                                                                        |
| **next-pwa** (opsional) | Service worker / add-to-home                               | `next-pwa`                               | Pertimbangan PWA shell-cache                                                                                   |

---

## 8. Batasan & Hal yang Perlu Diperhatikan

**Akurasi bahasa Banjar (PRIORITAS #1).**

- **Jangan pernah mengarang kosakata Banjar.** Saat generasi AI ragu → set `ai_confidence` rendah (<0.5) + isi `ai_notes`; item ini diprioritaskan validasi, **tidak** dijadikan jawaban benar soal sebelum disandingkan.
- Setiap kata Banjar yang muncul dalam dokumentasi/kode bersifat **ilustratif** dan belum tentu akurat. Tandai bila tidak yakin.

**Transparansi validasi (tidak bisa ditawar).**

- `ValidationBadge` **selalu** ditampilkan untuk konten (`ai_generated` / `flagged` / `human_validated` / `rejected`). **Dilarang** menyembunyikan status atau menampilkan konten AI seolah pasti benar.
- `rejected` dikecualikan dari learning path (tidak dihapus — audit trail).

**Server-authoritative & keamanan.**

- **RLS aktif di SEMUA tabel** (default deny). Konten kurikulum read-only publik; data pengguna hanya `auth.uid() = user_id`.
- Mutasi XP/streak/hearts/SRS **hanya** via Postgres function `security definer` / `service_role` — **tidak pernah** terima `isCorrect` atau nilai final dari klien.
- `SUPABASE_SERVICE_ROLE_KEY` & `GEMINI_API_KEY` **server-only**. Storage privat → akses via **signed URL** berdurasi.
- Validasi input Zod di setiap Server Action; rate-limit endpoint publik (`flagContent`, `submitAnswer`).

**Gemini — biaya & rate limit (R4).**

- Generasi **batch terjadwal**, bukan per-request. **Caching agresif** teks & audio — jangan regenerate bila sudah ada.
- Plafon token & TTS harian via env var; job berhenti saat plafon tercapai. **Antrian + exponential backoff** untuk error 429.
- Soal **hanya** dibangun dari kata yang sudah ada di DB; distraktor dari kosakata valid lain — tidak mengarang kata runtime.

**Audio.**

- Audio = **TTS AI tersimpan di Storage**, diputar dari signed URL — **bukan** panggil Gemini tiap request. Bila audio gagal → **fallback teks Banjar** agar soal tetap bisa dikerjakan.

**Animasi (ekspektasi realistis).**

- AI hanya menghasilkan **desain statis**; rigging & animasi (Rive/AE) dikerjakan **manusia**. Konsistensi karakter dijaga lewat satu **desain master** + cleanup manual.
- Setiap animasi punya **poster statis** untuk menghormati `prefers-reduced-motion`.

**Lain-lain.**

- **Mobile-first**: layout sesi soal dioptimalkan ~360–430px; pada `lg+` dibatasi `max-w-md` di tengah.
- **Dialek = label metadata** (`hulu`/`kuala`/`unknown`), **bukan** pemisah jalur belajar di MVP.
- **Realtime tidak dipakai** untuk gamifikasi inti MVP (XP/streak/hearts) — itu request-response; Realtime hanya untuk status validasi live & leaderboard (Fase 3).
- **MVP: minimal 2 tema (Salam & Sapaan, Keluarga), full free** — tanpa elemen monetisasi.
- Migrasi DB lewat **Supabase CLI** (versioned di git); jangan edit migrasi lama yang sudah deploy.
