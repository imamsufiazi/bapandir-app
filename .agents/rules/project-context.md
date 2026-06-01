---
name: project-context
trigger: always_on
---

# agent.md — Bapandir

> Konteks utama untuk AI coding assistant. Baca ini sebelum menulis kode. Detail final ada di PRD (`prd-master`, `prd-backend-database`, `prd-frontend`, `prd-assets`) + `ARCHITECTURE.md` + `BUILDING_PLAN.md`. **Jika ada konflik prinsip → PRD Master menang.**

## 1. Project Overview

Bapandir adalah web app pembelajaran bahasa **Banjar** (Kalimantan Selatan) bergaya Duolingo, _mobile-first_ (PWA-ready), mengajar dari bahasa Indonesia lewat peta level bergamifikasi (XP, streak, hearts, badge), sesi soal interaktif, maskot beranimasi, dan audio pelafalan. Tech stack: **Next.js (App Router) + TypeScript · Tailwind · Motion · Lottie/Rive · Supabase · Google Gen AI SDK (Gemini)**. Filosofi **AI-first**: konten, audio (TTS), dan aset visual digenerasi AI lalu divalidasi manusia bertahap (_validate-as-you-go_).

**Hal terpenting yang selalu diingat:** Banjar adalah _low-resource language_ dan AI rawan menghalusinasi. **Akurasi konten Banjar = prioritas #1.** Jangan pernah mengarang kosakata Banjar; tandai bila tidak yakin. Setiap konten tayang dengan **status validasi yang transparan** — tidak ada konten AI yang boleh menyamar sebagai pasti benar.

## 2. Tech Stack & Versi

| Teknologi     | Versi/Paket                              | Fungsi                                          |
| ------------- | ---------------------------------------- | ----------------------------------------------- |
| Next.js       | App Router (15.x)                        | Framework; Server Components default            |
| TypeScript    | `strict` aktif                           | Tipe; hindari `any`                             |
| Tailwind CSS  | 3.x                                      | Styling, mobile-first                           |
| Motion        | `motion` (eks-Framer Motion)             | Transisi UI antar soal                          |
| Rive          | `@rive-app/react-canvas`                 | Maskot interaktif (state machine)               |
| Lottie        | `react-lottie-player`                    | Animasi dekoratif (konfetti, streak, count-up)  |
| Supabase      | `@supabase/supabase-js`, `@supabase/ssr` | Auth, PostgreSQL+RLS, Storage, Realtime         |
| Google Gen AI | `@google/genai` (Gemini)                 | Generasi kosakata/soal + TTS (batch, server)    |
| Zustand       | `zustand`                                | State efemeral UI (sesi soal, optimistic)       |
| Zod           | `zod`                                    | Validasi input form + Server Action + output AI |
| Lucide        | `lucide-react`                           | Ikon UI                                         |

## 3. Struktur Folder

```
bapandir-web/
├── app/
│   ├── (marketing)/        # rute publik (onboarding)
│   ├── (auth)/             # login, register (Client)
│   ├── (app)/              # rute terproteksi (home, lesson, result, review,
│   │                       #   vocabulary, profile, leaderboard, settings)
│   ├── api/                # Route Handlers
│   └── layout.tsx          # root layout: font, providers
├── components/
│   ├── ui/                 # primitif (Button, Card, Badge)
│   ├── lesson/             # kartu soal, tombol jawaban, feedback
│   ├── gamification/       # XPBar, HeartsDisplay, StreakCounter
│   ├── character/          # MascotPlayer (Rive) + state machine
│   ├── validation/         # ValidationBadge, FlagContentButton ← wajib tampil
│   └── layout/             # BottomNav, AppShell, Skeletons
├── lib/
│   ├── supabase/           # client.ts (browser) · server.ts (RSC) · middleware
│   ├── actions/            # wrapper Server Actions (mutasi)
│   ├── ai/                 # gemini.ts — abstraksi vendor (server-only)
│   └── utils/              # formatter, mapper status validasi, env
├── stores/                 # Zustand: sessionStore, userProgressStore, audioStore, uiStore
├── hooks/                  # useHearts, useMascotState, useAudioPlayer, …
├── types/                  # tipe bersama, selaras kontrak backend
├── public/{animations,icons}/
├── supabase/migrations/    # *.sql versioned (Supabase CLI) — JANGAN edit migrasi lama yg sudah deploy
├── middleware.ts
└── tailwind.config.ts
```

**Jangan ubah struktur ini tanpa konfirmasi.** Folder yang strukturnya mengikat: `app/` (grouping rute `(marketing)`/`(auth)`/`(app)`), `lib/` (pemisahan supabase/actions/ai/utils sebagai abstraksi vendor), dan `supabase/migrations/` (urutan & versioning). Tambah file baru di dalam pola yang ada, bukan membuat skema folder baru.

## 4. Perintah Umum

```bash
# Install
npm install

# Dev server lokal (http://localhost:3000)
npm run dev

# Lint & format
npm run lint
npm run format

# Type check
npx tsc --noEmit

# Supabase — migrasi & reset DB lokal
supabase db reset                 # jalankan semua migrasi dari awal
supabase migration new <nama>     # buat file migrasi baru (jangan edit yg lama)

# Generate tipe TypeScript dari skema Supabase
supabase gen types typescript --local > types/database.types.ts
```

## 5. Konvensi Koding (wajib diikuti)

**Naming**

| Hal                      | Konvensi                           | Contoh                                           |
| ------------------------ | ---------------------------------- | ------------------------------------------------ |
| Komponen / file komponen | `PascalCase`                       | `ValidationBadge`, `XPBar.tsx`                   |
| Hook                     | `camelCase` prefix `use`           | `useMascotState.ts`                              |
| Store Zustand            | `camelCase` + sufiks `Store`       | `sessionStore.ts`                                |
| Server Action            | `camelCase` verba                  | `submitAnswer`, `completeLesson`, `flagContent`  |
| Tabel & kolom DB         | `snake_case` (tabel jamak)         | `user_lesson_progress`, `validation_status`      |
| Postgres function        | `snake_case`                       | `award_xp`, `update_srs`                         |
| Aset                     | `kategori_subjek_varian_state.ext` | `char_galuh_idle.riv`, `validation_badge_ai.svg` |

**Server vs Client Component**

- Default = **Server Component**. Naik ke `"use client"` **hanya** bila butuh `useState`/`useEffect`, event handler, `window`/`Audio`, atau animasi berbasis state.
- Server: layout, peta level, profil, daftar review/kosakata, fetch awal leaderboard.
- Client: login/register, sesi soal, hasil sesi, settings, `MascotPlayer`, `AudioPlayerMini`.

**Data fetching**

- Baca (render awal): Supabase **server client** di Server Component (aman RLS + sesi).
- Mutasi (semua nilai): **Server Action** (`lib/actions/*`) — klien tidak menulis tabel nilai langsung.
- Auth & Realtime: Supabase **browser client** di Client Component; unsubscribe saat unmount.
- Optimistic UI di Zustand **wajib direkonsiliasi** dengan respons server. Zustand = representasi UI, **bukan** sumber kebenaran.

**TypeScript**

- `strict` wajib. Hindari `any`; pakai `unknown` + penyempitan tipe.
- `interface` untuk objek/props; `type` untuk union/tuple/alias.
- Tipe bersama di `types/`; jangan duplikasi shape DB. Parse output Gemini lewat Zod `safeParse` sebelum dipercaya.

**Tailwind / mobile-first**

- Desain dari layar kecil (~360–430px) ke atas; pada `lg+` batasi konten `max-w-md` di tengah.
- Hormati `prefers-reduced-motion`: sediakan poster statis untuk setiap animasi.

## 6. Aturan Penting (JANGAN dilanggar)

1. **Jangan mengarang kosakata Banjar.** Saat generasi AI ragu → set `ai_confidence` rendah (<0.5) + isi `ai_notes`; item ini diprioritaskan validasi dan **tidak** dijadikan jawaban benar soal sebelum disandingkan. Kata Banjar dalam dokumentasi/komentar bersifat **ilustratif** — tandai bila tidak yakin.
2. **`ValidationBadge` selalu tampil** untuk konten bahasa (`ai_generated`/`flagged`/`human_validated`). Dilarang menyembunyikan status atau menampilkan konten AI seolah pasti benar. `rejected` dikecualikan dari learning path (tidak dihapus — audit trail).
3. **Pakai field `ai_generated` / `validation_status`** di setiap query & UI konten. Query konten **tidak** menyaring berdasarkan validasi; setiap item membawa `validation_status` ke frontend.
4. **Server-authoritative.** Kebenaran jawaban, XP, streak, hearts, SRS dihitung di server (Postgres function `security definer`). Klien tidak pernah mengirim `isCorrect` atau nilai final.
5. **RLS aktif di SEMUA tabel** (default deny). Konten kurikulum read-only publik; data pengguna hanya `auth.uid() = user_id`.
6. **Jangan commit `.env`** atau rahasia. `SUPABASE_SERVICE_ROLE_KEY` & `GEMINI_API_KEY` **server-only** — jangan pernah bocor ke klien. Storage privat → akses via signed URL berdurasi.
7. **AI di waktu produksi (batch), bukan per-request pengguna.** Gemini dipanggil saat seeding/produksi; hasil di-cache di DB/Storage. Soal dibangun **hanya** dari kosakata yang sudah ada di DB; distraktor dari kosakata valid lain.
8. **Jangan install library tanpa konfirmasi.** Pakai stack yang sudah ditetapkan.

## 7. Referensi Dokumen

| Topik                                                              | Dokumen                |
| ------------------------------------------------------------------ | ---------------------- |
| Arah produk, prinsip, keputusan final                              | `prd-master`           |
| Skema DB, RLS, gamifikasi server, SRS, integrasi Gemini, guardrail | `prd-backend-database` |
| UI/UX, komponen, tipe soal, state UI, validasi badge, mobile-first | `prd-frontend`         |
| Maskot, animasi, ilustrasi, motif, token desain, pipeline aset AI  | `prd-assets`           |
| Orientasi teknis, ADR, struktur folder, env vars                   | `ARCHITECTURE.md`      |
| Urutan task per fase (F0/F1), Definition of Done                   | `BUILDING_PLAN.md`     |

> Untuk task apa pun yang menyentuh kosakata/konten Banjar: ingat aturan akurasi (#1). Untuk task yang menampilkan konten ke pengguna: ingat transparansi `ValidationBadge` (#2).

## 8. Pola yang Dipakai

**Supabase fetch (Server Component, RLS-safe)**

```tsx
import { createServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = createServerClient();
  const { data: lessons } = await supabase
    .from("lessons")
    .select("id, title, validation_status") // status selalu ikut diambil
    .eq("is_published", true)
    .order("sort_order");
  return <LevelPath lessons={lessons ?? []} />;
}
```

**Loading & error state**

```tsx
// Skeleton untuk peta level / kartu soal saat fetch; maskot state "thinking"
// sebagai indikator loading ramah.
if (isLoading) return <LessonSkeleton />;
if (error) return <ErrorRetry onRetry={refetch} message="Gagal memuat soal" />;
// Audio: bila TTS gagal → fallback teks Banjar agar soal tetap bisa dikerjakan.
```

**Rive state machine (maskot)**

```tsx
// State sesuai kontrak useMascotState:
// idle · welcome · thinking · happy · encourage · celebrate · sleepy
const { state } = useMascotState(); // happy=benar, encourage=salah (menyemangati)
return <MascotPlayer state={state} />; // dynamic import, ssr:false, poster statis
```

**Gemini guardrail (server / batch — bukan per-request)**

```ts
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

const res = await ai.models.generateContent({
  model: process.env.GEMINI_TEXT_MODEL!,
  contents: `Topik: ${topic}. Hasilkan ${count} item.`,
  config: {
    systemInstruction: SYSTEM_PROMPT, // "JANGAN mengarang kata Banjar; jika ragu set ai_confidence rendah + ai_notes"
    responseMimeType: "application/json",
    responseSchema: VOCAB_SCHEMA,
  },
});
const items = VocabZodSchema.safeParse(JSON.parse(res.text)); // tolak jika invalid
// simpan dgn validation_status = 'ai_generated', simpan ai_confidence & ai_notes
```

## Current Focus

<!-- Isi: fase, task ID, dan deskripsi singkat task yang sedang dikerjakan sebelum mulai sesi -->
