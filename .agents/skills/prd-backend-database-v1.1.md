---
name: prd-backend
description: >
  Muat saat mengerjakan task yang menyentuh skema DB, RLS, Postgres functions/triggers,
  integrasi Gemini (guardrail, structured output, budget), SRS, gamifikasi server-authoritative,
  atau pipeline audio TTS ke Storage. Contoh task: F0-07, F0-08, F0-09, F0-10,
  F1-01, F1-02, F1-03, F1-07, F1-08.
---

# PRD Backend & Database — Bapandir

> **Lapisan Backend, Database, dan Integrasi AI** untuk web app pembelajaran bahasa Banjar bergaya Duolingo.

| Atribut          | Keterangan                                                                                                                                |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Nama Produk**  | Bapandir                                                                                                                                  |
| **Tipe Dokumen** | PRD Turunan — Backend & Database                                                                                                          |
| **Versi**        | v1.0                                                                                                                                      |
| **Tanggal**      | 2026-05-29                                                                                                                                |
| **Mengacu pada** | PRD Master Bapandir v1.1 (AI-first)                                                                                                       |
| **Pemilik**      | Backend Engineer / Database Architect                                                                                                     |
| **Tech Stack**   | Supabase (PostgreSQL · Auth · Realtime · Storage) · Next.js Route Handlers / Server Actions · Google Gen AI SDK (`@google/genai`, Gemini) |
| **Audiens**      | Backend, DevOps, validator bahasa, frontend (kontrak API), pemilik produk                                                                 |

> **⚠️ Catatan keselarasan dengan PRD Master (WAJIB DIBACA):**
> PRD Master v1.1 telah **memfinalkan pendekatan AI-first**. Karena itu, dokumen ini **secara sengaja menyimpang** dari sebagian asumsi "curated-first":
>
> - **Sumber konten utama = AI (Gemini)**, bukan dataset penutur asli yang dikurasi lebih dulu. Manusia berperan **memvalidasi**, bukan menyusun dari nol.
> - **Audio = TTS AI (Gemini)**, **bukan** rekaman penutur asli. Skema audio tetap menyimpan status validasi.
> - **Semua data tayang** (termasuk `ai_generated`), **selalu** dengan status validasi transparan.
> - Validasi manusia berjalan **bertahap (validate-as-you-go)** + **komunitas terbuka ala Wikipedia** (Fase 2).
>
> Strategi anti-halusinasi di sini **tetap ditekankan kuat**, tetapi diwujudkan melalui **status validasi transparan + guardrail generasi + alur koreksi**, bukan melalui "kurasi penutur asli sebelum tayang". Jika ada konflik prinsip, **PRD Master menang**.

---

## Daftar Isi

1. [Ringkasan & Prinsip Arsitektur](#1-ringkasan--prinsip-arsitektur)
2. [Strategi Konten & Anti-Halusinasi (PRIORITAS #1)](#2-strategi-konten--anti-halusinasi-prioritas-1)
3. [Skema Database PostgreSQL](#3-skema-database-postgresql)
4. [ERD (Mermaid)](#4-erd-mermaid)
5. [Audio Pelafalan (TTS AI)](#5-audio-pelafalan-tts-ai)
6. [Auth & Otorisasi (RLS)](#6-auth--otorisasi-rls)
7. [Logika Gamifikasi Sisi Server](#7-logika-gamifikasi-sisi-server)
8. [Spaced Repetition System (SRS)](#8-spaced-repetition-system-srs)
9. [API: Route Handlers & Server Actions](#9-api-route-handlers--server-actions)
10. [Integrasi Gemini (Google Gen AI SDK)](#10-integrasi-gemini-google-gen-ai-sdk)
11. [Realtime (Supabase)](#11-realtime-supabase)
12. [Keamanan](#12-keamanan)
13. [Migrasi & Seeding](#13-migrasi--seeding)
14. [Lampiran](#14-lampiran)

---

## 1. Ringkasan & Prinsip Arsitektur

Backend Bapandir bertugas: (a) menyimpan kurikulum, konten bahasa Banjar, dan **status validasinya**; (b) mengelola progres belajar & gamifikasi (XP, streak, hearts, SRS); (c) menjalankan integrasi Gemini untuk **generasi konten, TTS, dan personalisasi**; (d) menegakkan keamanan via Supabase Auth + RLS.

**Prinsip:**

- **Server-authoritative.** Semua perhitungan bernilai (XP, streak, hearts, unlock, SRS) **dihitung di server** (Server Actions / Route Handlers / Postgres functions). Klien tidak dipercaya untuk mengirim nilai XP/streak final.
- **Tayangkan semua, tandai statusnya.** Query konten **tidak** menyaring berdasarkan validasi; setiap item membawa `validation_status` yang dikirim ke frontend.
- **AI di waktu produksi, bukan per-request.** Generasi Gemini (teks/TTS/visual) berjalan saat **batch produksi/pembaruan konten** dan disimpan, **bukan** dipanggil tiap pengguna membuka pelajaran. Ini menekan biaya (R4) dan latensi.
- **Abstraksi vendor.** Akses ke Gemini & Supabase dibungkus modul layanan (`lib/ai/*`, `lib/db/*`) agar mengurangi lock-in (R9).
- **Data minimum & RLS-by-default.** Setiap tabel RLS aktif; pengguna hanya melihat datanya sendiri kecuali konten kurikulum yang memang publik.

### 1.1 Diagram Alur Backend

```
Next.js (Server Actions / Route Handlers)
        │
        ├── Supabase Auth ──── JWT (auth.uid())
        │
        ├── PostgreSQL (RLS) ── kurikulum, progres, XP/streak/hearts,
        │                       status validasi, label dialek, SRS
        │
        ├── Supabase Storage ── audio TTS, ilustrasi/animasi AI
        │
        ├── Supabase Realtime ─ leaderboard, status validasi live
        │
        └── Worker/Job (produksi konten)
                 └── Google Gen AI SDK (Gemini)
                       • generate kosakata/kalimat/soal
                       • TTS audio Banjar
                       • personalisasi (fase lanjut)
```

---

## 2. Strategi Konten & Anti-Halusinasi (PRIORITAS #1)

Bahasa Banjar adalah _low-resource language_; Gemini **rawan menghalusinasi** kosakata, ejaan, dan terjemahan. Karena PRD Master memilih **AI-first**, strategi anti-halusinasi **tidak** berupa "kurasi dulu sebelum tayang", melainkan **kontrol berlapis di sekitar generasi + transparansi + koreksi**.

### 2.1 Status Validasi (inti kepercayaan)

Setiap item konten bahasa membawa enum status:

| Status            | Arti                                                     | Tampil ke user?                          |
| ----------------- | -------------------------------------------------------- | ---------------------------------------- |
| `ai_generated`    | Hasil murni Gemini, belum diperiksa manusia              | Ya, ditandai "perlu ditinjau"            |
| `flagged`         | Dilaporkan bermasalah, menunggu peninjauan               | Ya, ditandai "dilaporkan"                |
| `human_validated` | Sudah diperiksa & disetujui validator                    | Ya, ditandai "tervalidasi"               |
| `rejected`        | Ditolak validator (salah); tidak dipakai dalam pelajaran | Tidak (disembunyikan dari learning path) |

> Catatan: `unvalidated` dari PRD Master diperlakukan setara `ai_generated`. `rejected` ditambahkan agar item yang divalidasi-salah bisa dikecualikan dari pelajaran tanpa dihapus (audit trail).

### 2.2 Tujuh Lapis Kontrol Anti-Halusinasi

1. **Guardrail prompt (§10).** Prompt Gemini menegaskan: jangan mengarang kata jika tidak yakin; tandai derajat keyakinan; keluarkan JSON terstruktur dengan field `ai_confidence` dan `ai_notes`.
2. **Skor keyakinan tersimpan.** Field `ai_confidence` (0–1) disimpan; item berkeyakinan rendah otomatis diprioritaskan untuk validasi & diberi penanda lebih kuat.
3. **Transparansi wajib.** Frontend **selalu** menampilkan `validation_status`. Tidak ada konten AI yang menyamar sebagai pasti benar (guardrail metric PRD Master §4.3).
4. **Validate-as-you-go.** Validator (pemilik produk) memvalidasi item per item, **diprioritaskan berdasarkan frekuensi pemakaian** (`usage_count`) dan laporan.
5. **Lapor kesalahan (sejak MVP).** Pengguna menandai item → status `flagged` → masuk antrean tinjauan.
6. **Validasi komunitas terbuka (Fase 2).** Ruang publik ala Wikipedia; kontribusi masuk alur peninjauan dengan **versioning + rollback + reputasi** (R7).
7. **Pemisahan "kebenaran soal".** Soal latihan **hanya dibangun dari item yang ada di tabel** (bukan teks bebas dari Gemini saat runtime). Distraktor (pilihan salah) diambil dari kosakata lain yang valid/sejenis, sehingga jawaban benar selalu mengacu ke record nyata, bukan halusinasi runtime.

### 2.3 Prioritas Validasi (formula)

```
validation_priority = (usage_count * w_usage)
                     + (flag_count   * w_flag)
                     + ((1 - ai_confidence) * w_conf)
```

Default bobot: `w_usage=1.0`, `w_flag=5.0`, `w_conf=2.0`. Item dengan `flagged` selalu naik ke atas antrean. Disajikan via view `vocabulary_validation_queue`.

### 2.4 Label Dialek (bukan pemisah)

Setiap item menyimpan `dialect` (`hulu` | `kuala` | `unknown`) sebagai **metadata**. MVP **tidak** memisahkan jalur belajar per dialek; label disimpan agar Fase 3 bisa menyaring/memisah tanpa migrasi data ulang.

---

## 3. Skema Database PostgreSQL

Semua tabel di-prefix logis per domain. ENUM didefinisikan lebih dulu. Timestamp pakai `timestamptz`. PK pakai `uuid` (`gen_random_uuid()`), kecuali tabel berurut yang butuh `bigint identity`.

### 3.1 Extensions & ENUMs

```sql
create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "pg_trgm";     -- pencarian teks kosakata

create type validation_status as enum ('ai_generated', 'flagged', 'human_validated', 'rejected');
create type dialect_label    as enum ('hulu', 'kuala', 'unknown');
create type question_type    as enum ('multiple_choice', 'match_pairs', 'arrange_words', 'listen_choose', 'fill_blank');
create type content_source   as enum ('ai_gemini', 'human', 'community');
create type flag_status       as enum ('open', 'reviewing', 'resolved', 'dismissed');
create type achievement_kind as enum ('streak', 'xp', 'theme_complete', 'lessons_count', 'perfect_lesson');
```

### 3.2 Pengguna & Profil

`auth.users` dikelola Supabase Auth. Kita simpan profil aplikatif di `public.profiles` (1:1).

```sql
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text unique not null check (char_length(username) between 3 and 24),
  display_name  text,
  avatar_url    text,
  motivation    text,                               -- dari onboarding (F1)
  learn_goal_xp_daily int not null default 30 check (learn_goal_xp_daily > 0),
  is_validator  boolean not null default false,     -- hak validasi (pemilik/komunitas tepercaya)
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index idx_profiles_username on public.profiles using gin (username gin_trgm_ops);
```

### 3.3 Kurikulum: Courses → Units → Lessons

```sql
create table public.courses (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  title        text not null,                       -- "Banjar untuk Pemula"
  source_lang  text not null default 'id',
  target_lang  text not null default 'bjn',
  is_published boolean not null default false,
  created_at   timestamptz not null default now()
);

create table public.units (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses(id) on delete cascade,
  title       text not null,                        -- tema: "Salam & Sapaan"
  description text,
  sort_order  int not null,                         -- urutan dalam course
  is_published boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (course_id, sort_order)
);
create index idx_units_course on public.units(course_id);

create table public.lessons (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references public.units(id) on delete cascade,
  title       text not null,
  sort_order  int not null,                         -- urutan dalam unit (untuk unlock)
  xp_reward   int not null default 10 check (xp_reward >= 0),
  is_published boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (unit_id, sort_order)
);
create index idx_lessons_unit on public.lessons(unit_id);
```

### 3.4 Kosakata (jantung konten + validasi)

```sql
create table public.vocabulary (
  id                uuid primary key default gen_random_uuid(),
  banjar            text not null,                  -- kata/frasa Banjar (mungkin belum valid!)
  indonesian        text not null,                  -- arti bahasa Indonesia
  example_banjar    text,                           -- contoh kalimat (AI)
  example_indonesian text,
  dialect           dialect_label not null default 'unknown',
  pos               text,                           -- part of speech (opsional)
  cultural_note     text,                           -- catatan budaya (F12)

  -- Anti-halusinasi & validasi
  source            content_source not null default 'ai_gemini',
  validation_status validation_status not null default 'ai_generated',
  ai_confidence     numeric(3,2) check (ai_confidence between 0 and 1),
  ai_model          text,                           -- mis. "gemini-2.x"
  ai_notes          text,                           -- catatan ketidakyakinan dari model
  validated_by      uuid references public.profiles(id),
  validated_at      timestamptz,

  -- Prioritas validasi
  usage_count       int not null default 0,         -- berapa kali muncul di soal yang dijawab
  flag_count        int not null default 0,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index idx_vocab_status   on public.vocabulary(validation_status);
create index idx_vocab_dialect  on public.vocabulary(dialect);
create index idx_vocab_banjar_trgm on public.vocabulary using gin (banjar gin_trgm_ops);
create index idx_vocab_priority on public.vocabulary(validation_status, usage_count desc);
```

Relasi N:N antara lesson dan vocabulary (satu kata bisa muncul di banyak pelajaran):

```sql
create table public.lesson_vocabulary (
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  vocab_id   uuid not null references public.vocabulary(id) on delete cascade,
  sort_order int not null default 0,
  primary key (lesson_id, vocab_id)
);
```

### 3.5 Soal & Pilihan Jawaban

```sql
create table public.questions (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  vocab_id      uuid references public.vocabulary(id) on delete set null, -- kata yang diuji
  type          question_type not null,
  prompt        text not null,                       -- teks instruksi/soal
  audio_id      uuid,                                -- untuk listen_choose (FK di §5)
  correct_answer text,                               -- untuk arrange_words / fill_blank
  sort_order    int not null default 0,
  source        content_source not null default 'ai_gemini',
  validation_status validation_status not null default 'ai_generated',
  ai_confidence numeric(3,2) check (ai_confidence between 0 and 1),
  created_at    timestamptz not null default now()
);
create index idx_questions_lesson on public.questions(lesson_id);

create table public.answer_options (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label       text not null,                         -- teks pilihan
  is_correct  boolean not null default false,
  sort_order  int not null default 0,
  vocab_id    uuid references public.vocabulary(id)  -- distraktor mengacu kata nyata (anti-halusinasi)
);
create index idx_options_question on public.answer_options(question_id);
-- minimal satu jawaban benar per soal pilihan ganda dijaga di layer aplikasi + trigger validasi
```

### 3.6 Progres Pengguna

```sql
-- Progres per pelajaran
create table public.user_lesson_progress (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  status        text not null default 'in_progress', -- in_progress | completed
  best_accuracy numeric(4,3),                          -- 0..1
  completed_at  timestamptz,
  updated_at    timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index idx_ulp_user on public.user_lesson_progress(user_id);

-- Catatan tiap percobaan jawab (untuk analitik & SRS)
create table public.user_question_attempts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  is_correct  boolean not null,
  answered_at timestamptz not null default now()
);
create index idx_uqa_user_time on public.user_question_attempts(user_id, answered_at desc);
```

### 3.7 Gamifikasi: XP, Streak, Hearts

```sql
-- Agregat XP (denormalisasi untuk leaderboard cepat)
create table public.user_xp (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  total_xp   bigint not null default 0 check (total_xp >= 0),
  updated_at timestamptz not null default now()
);

-- Ledger XP (sumber kebenaran, append-only)
create table public.xp_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  amount     int not null,
  reason     text not null,                          -- 'lesson_complete' | 'correct_answer' | 'streak_bonus'
  lesson_id  uuid references public.lessons(id),
  created_at timestamptz not null default now()
);
create index idx_xp_events_user on public.xp_events(user_id, created_at desc);

create table public.streaks (
  user_id          uuid primary key references public.profiles(id) on delete cascade,
  current_streak   int not null default 0 check (current_streak >= 0),
  longest_streak   int not null default 0,
  last_active_date date,                             -- tanggal aktivitas terakhir (zona waktu user)
  streak_freezes   int not null default 0,           -- pelindung streak
  timezone         text not null default 'Asia/Makassar',
  updated_at       timestamptz not null default now()
);

create table public.hearts (
  user_id        uuid primary key references public.profiles(id) on delete cascade,
  current_hearts int not null default 5 check (current_hearts between 0 and 5),
  max_hearts     int not null default 5,
  last_refill_at timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);
```

### 3.8 Achievements & Leaderboard

```sql
create table public.achievements (
  id          uuid primary key default gen_random_uuid(),
  code        text unique not null,                  -- 'streak_7', 'first_lesson'
  kind        achievement_kind not null,
  title       text not null,
  description text,
  threshold   int,                                   -- nilai pemicu (mis. 7 untuk streak 7 hari)
  icon_key    text
);

create table public.user_achievements (
  user_id        uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at      timestamptz not null default now(),
  primary key (user_id, achievement_id)
);
```

Leaderboard dibuat sebagai **materialized view** (di-refresh berkala) agar query ringan; liga mingguan dihitung dari `xp_events` berjendela waktu.

```sql
create materialized view public.leaderboard_alltime as
select x.user_id, p.username, p.display_name, p.avatar_url, x.total_xp,
       rank() over (order by x.total_xp desc) as rank
from public.user_xp x
join public.profiles p on p.id = x.user_id;
create unique index idx_lb_alltime_user on public.leaderboard_alltime(user_id);

-- XP mingguan (untuk liga): dihitung on-demand via view biasa
create view public.leaderboard_weekly as
select e.user_id, p.username, p.display_name,
       coalesce(sum(e.amount),0) as weekly_xp
from public.xp_events e
join public.profiles p on p.id = e.user_id
where e.created_at >= date_trunc('week', now())
group by e.user_id, p.username, p.display_name;
```

### 3.9 SRS (Spaced Repetition)

```sql
create table public.user_vocab_srs (
  user_id        uuid not null references public.profiles(id) on delete cascade,
  vocab_id       uuid not null references public.vocabulary(id) on delete cascade,
  ease_factor    numeric(4,2) not null default 2.50, -- faktor kemudahan (SM-2)
  interval_days  int not null default 0,
  repetitions    int not null default 0,
  due_date       date not null default current_date,
  last_reviewed  timestamptz,
  primary key (user_id, vocab_id)
);
create index idx_srs_due on public.user_vocab_srs(user_id, due_date);
```

### 3.10 Lapor Kesalahan & Validasi Komunitas (Fase 2)

```sql
create table public.content_flags (
  id          bigint generated always as identity primary key,
  user_id     uuid references public.profiles(id) on delete set null,
  vocab_id    uuid references public.vocabulary(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  reason      text not null,
  status      flag_status not null default 'open',
  created_at  timestamptz not null default now(),
  resolved_by uuid references public.profiles(id),
  resolved_at timestamptz,
  check (vocab_id is not null or question_id is not null)
);
create index idx_flags_status on public.content_flags(status, created_at);

-- Versioning untuk ruang validasi komunitas ala Wikipedia (rollback-able)
create table public.vocab_revisions (
  id          bigint generated always as identity primary key,
  vocab_id    uuid not null references public.vocabulary(id) on delete cascade,
  editor_id   uuid references public.profiles(id),
  banjar      text,
  indonesian  text,
  example_banjar text,
  dialect     dialect_label,
  note        text,
  is_applied  boolean not null default false,        -- sudah disetujui & diterapkan?
  created_at  timestamptz not null default now()
);
create index idx_revisions_vocab on public.vocab_revisions(vocab_id, created_at desc);
```

---

## 4. ERD (Mermaid)

```mermaid
erDiagram
    profiles ||--o{ user_lesson_progress : has
    profiles ||--|| user_xp : has
    profiles ||--|| streaks : has
    profiles ||--|| hearts : has
    profiles ||--o{ xp_events : earns
    profiles ||--o{ user_question_attempts : makes
    profiles ||--o{ user_vocab_srs : reviews
    profiles ||--o{ user_achievements : unlocks
    profiles ||--o{ content_flags : reports

    courses ||--o{ units : contains
    units ||--o{ lessons : contains
    lessons ||--o{ questions : contains
    lessons ||--o{ lesson_vocabulary : includes
    lessons ||--o{ user_lesson_progress : tracked_by

    vocabulary ||--o{ lesson_vocabulary : in
    vocabulary ||--o{ questions : tested_by
    vocabulary ||--o{ user_vocab_srs : scheduled
    vocabulary ||--o{ audio_assets : pronounced_by
    vocabulary ||--o{ content_flags : flagged_by
    vocabulary ||--o{ vocab_revisions : revised_by

    questions ||--o{ answer_options : has
    questions ||--o{ user_question_attempts : answered_in
    questions }o--|| audio_assets : may_use

    achievements ||--o{ user_achievements : awarded
```

---

## 5. Audio Pelafalan (TTS AI)

> **Penyimpangan dari brief:** PRD Master menetapkan audio = **TTS AI (Gemini)**, **bukan** rekaman penutur asli (Non-Goal MVP). Skema tetap dirancang agar **bisa** menampung rekaman manusia di masa depan (`source = 'human'`) tanpa migrasi ulang.

```sql
create type audio_source as enum ('ai_tts', 'human_recording');

create table public.audio_assets (
  id                uuid primary key default gen_random_uuid(),
  vocab_id          uuid references public.vocabulary(id) on delete cascade,
  question_id       uuid references public.questions(id) on delete set null,
  storage_path      text not null,                  -- path di Supabase Storage (bucket 'audio')
  source            audio_source not null default 'ai_tts',
  ai_model          text,                            -- model TTS
  voice_id          text,                            -- preset suara
  duration_ms       int,
  validation_status validation_status not null default 'ai_generated',
  validated_by      uuid references public.profiles(id),
  validated_at      timestamptz,
  created_at        timestamptz not null default now()
);
create index idx_audio_vocab on public.audio_assets(vocab_id);
```

FK lanjutan untuk `questions.audio_id` (didefinisikan setelah `audio_assets` ada):

```sql
alter table public.questions
  add constraint fk_questions_audio
  foreign key (audio_id) references public.audio_assets(id) on delete set null;
```

**Storage:** bucket `audio` (private; akses via signed URL), `illustrations`, `animations` (Lottie/Rive JSON). Audio di-_cache_ agresif (R4): URL ditandatangani jangka panjang + CDN. Karena audio digenerasi saat produksi, tidak ada pemanggilan TTS per-request.

**Validasi audio:** audio kata frekuensi-tinggi diprioritaskan untuk ditinjau (R2). Audio yang dinilai salah lafal → `flagged` → regenerate dengan voice/prompt berbeda atau (fase lanjut) diganti rekaman manusia.

---

## 6. Auth & Otorisasi (RLS)

### 6.1 Alur Auth

Supabase Auth (email/password + opsi sosial). Saat sign-up sukses, **trigger** membuat baris awal di `profiles`, `user_xp`, `streaks`, `hearts`.

```sql
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, username, display_name)
    values (new.id, 'user_' || left(new.id::text, 8), null);
  insert into public.user_xp (user_id) values (new.id);
  insert into public.streaks (user_id) values (new.id);
  insert into public.hearts  (user_id) values (new.id);
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

### 6.2 Prinsip RLS

- **Konten kurikulum** (`courses`, `units`, `lessons`, `questions`, `answer_options`, `vocabulary`, `audio_assets`): **read-only publik** untuk yang `is_published`/tayang; tulis hanya `service_role` atau validator.
- **Data pengguna** (`profiles`, progres, XP, streak, hearts, SRS, achievements): pengguna hanya akses **miliknya sendiri** (`auth.uid() = user_id`).
- **Mutasi gamifikasi** (XP/streak/hearts) **tidak** diizinkan langsung dari klien — hanya lewat **Postgres function `security definer`** / Server Action dengan `service_role`. RLS klien hanya `select`.

### 6.3 Contoh Policy

```sql
-- Aktifkan RLS
alter table public.profiles            enable row level security;
alter table public.vocabulary          enable row level security;
alter table public.lessons             enable row level security;
alter table public.user_lesson_progress enable row level security;
alter table public.user_xp             enable row level security;
alter table public.xp_events           enable row level security;
alter table public.streaks             enable row level security;
alter table public.hearts              enable row level security;
alter table public.user_vocab_srs      enable row level security;
alter table public.content_flags       enable row level security;

-- PROFILES: baca publik (untuk leaderboard), tulis hanya milik sendiri
create policy "profiles_read_all" on public.profiles
  for select using (true);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- VOCABULARY: semua boleh baca (tayangkan semua, dengan status). Tulis hanya validator.
create policy "vocab_read_all" on public.vocabulary
  for select using (true);
create policy "vocab_write_validator" on public.vocabulary
  for update using (
    exists (select 1 from public.profiles p
            where p.id = auth.uid() and p.is_validator)
  );

-- LESSONS: baca hanya yang published
create policy "lessons_read_published" on public.lessons
  for select using (is_published = true);

-- USER_LESSON_PROGRESS: hanya milik sendiri
create policy "ulp_select_own" on public.user_lesson_progress
  for select using (auth.uid() = user_id);
create policy "ulp_upsert_own" on public.user_lesson_progress
  for insert with check (auth.uid() = user_id);
create policy "ulp_update_own" on public.user_lesson_progress
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- USER_XP / XP_EVENTS: pengguna hanya BACA; tulis via function security definer
create policy "user_xp_select_own" on public.user_xp
  for select using (auth.uid() = user_id);
create policy "xp_events_select_own" on public.xp_events
  for select using (auth.uid() = user_id);

-- STREAKS / HEARTS / SRS: baca milik sendiri (tulis lewat function)
create policy "streaks_select_own" on public.streaks
  for select using (auth.uid() = user_id);
create policy "hearts_select_own" on public.hearts
  for select using (auth.uid() = user_id);
create policy "srs_select_own" on public.user_vocab_srs
  for select using (auth.uid() = user_id);

-- CONTENT_FLAGS: pengguna boleh buat & lihat laporannya sendiri
create policy "flags_insert_own" on public.content_flags
  for insert with check (auth.uid() = user_id);
create policy "flags_select_own" on public.content_flags
  for select using (auth.uid() = user_id
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.is_validator));
```

---

## 7. Logika Gamifikasi Sisi Server

Semua perhitungan berikut dijalankan sebagai **Postgres function `security definer`** dipanggil dari Server Action, agar tidak bisa dimanipulasi klien.

### 7.1 XP

- `correct_answer`: +2 XP (parameter, final di tuning).
- `lesson_complete`: +`xp_reward` lesson.
- `streak_bonus`: +5 XP saat menyelesaikan ≥1 pelajaran di hari aktif.

Setiap pemberian XP **menulis ke `xp_events`** (sumber kebenaran) lalu memperbarui agregat `user_xp` dalam **satu transaksi**.

```sql
create function public.award_xp(p_user uuid, p_amount int, p_reason text, p_lesson uuid default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  insert into public.xp_events(user_id, amount, reason, lesson_id)
    values (p_user, p_amount, p_reason, p_lesson);
  update public.user_xp
    set total_xp = total_xp + p_amount, updated_at = now()
    where user_id = p_user;
end; $$;
```

### 7.2 Streak (termasuk reset harian)

Streak berbasis **tanggal lokal pengguna** (`streaks.timezone`). Logika saat pengguna menyelesaikan aktivitas:

- Jika `last_active_date = hari_ini` → tidak berubah.
- Jika `last_active_date = kemarin` → `current_streak += 1`.
- Jika gap > 1 hari:
  - Jika `streak_freezes > 0` dan gap = 2 hari → pakai 1 freeze, streak dipertahankan.
  - Selain itu → `current_streak = 1` (reset).
- `longest_streak = max(longest_streak, current_streak)`.

```sql
create function public.touch_streak(p_user uuid)
returns int language plpgsql security definer set search_path = public as $$
declare s record; today date; gap int;
begin
  select * into s from public.streaks where user_id = p_user for update;
  today := (now() at time zone s.timezone)::date;
  if s.last_active_date is null then
    update public.streaks set current_streak=1, longest_streak=greatest(longest_streak,1),
      last_active_date=today, updated_at=now() where user_id=p_user;
    return 1;
  end if;
  gap := today - s.last_active_date;
  if gap = 0 then
    return s.current_streak;                       -- sudah aktif hari ini
  elsif gap = 1 then
    update public.streaks set current_streak=current_streak+1,
      longest_streak=greatest(longest_streak,current_streak+1),
      last_active_date=today, updated_at=now() where user_id=p_user;
    return s.current_streak + 1;
  elsif gap = 2 and s.streak_freezes > 0 then
    update public.streaks set streak_freezes=streak_freezes-1,
      last_active_date=today, updated_at=now() where user_id=p_user; -- freeze menyelamatkan
    return s.current_streak;
  else
    update public.streaks set current_streak=1,
      last_active_date=today, updated_at=now() where user_id=p_user; -- reset
    return 1;
  end if;
end; $$;
```

> **Reset harian** tidak butuh cron: streak dievaluasi _lazily_ saat pengguna kembali aktif (membandingkan `last_active_date` vs hari ini). Cron opsional (pg_cron) hanya untuk refresh leaderboard & metrik.

### 7.3 Hearts

- Mulai 5 hearts. Jawaban salah → −1. Saat 0 → sesi tidak bisa lanjut (jeda, bukan hukuman keras).
- **Regenerasi berbasis waktu**: +1 heart setiap `HEART_REFILL_MINUTES` (mis. 30 menit) sejak `last_refill_at`, hingga `max_hearts`. Dihitung _lazily_ saat dibaca.

```sql
create function public.get_hearts(p_user uuid)
returns int language plpgsql security definer set search_path = public as $$
declare h record; refill_min int := 30; gained int;
begin
  select * into h from public.hearts where user_id=p_user for update;
  if h.current_hearts < h.max_hearts then
    gained := floor(extract(epoch from (now()-h.last_refill_at))/60/refill_min);
    if gained > 0 then
      update public.hearts
        set current_hearts = least(max_hearts, current_hearts + gained),
            last_refill_at = last_refill_at + (gained*refill_min || ' minutes')::interval,
            updated_at = now()
        where user_id=p_user
        returning current_hearts into h.current_hearts;
    end if;
  end if;
  return h.current_hearts;
end; $$;
```

### 7.4 Unlock Level

Sebuah lesson terbuka jika lesson sebelumnya (`sort_order - 1` dalam unit yang sama) berstatus `completed`; unit terbuka jika unit sebelumnya selesai. Dihitung via fungsi/view yang menggabungkan `lessons` × `user_lesson_progress`. Lesson pertama selalu terbuka.

---

## 8. Spaced Repetition System (SRS)

Algoritma berbasis **SM-2** yang disederhanakan. Setelah pengguna menjawab soal terkait sebuah kata, kualitas jawaban memetakan ke pembaruan jadwal.

- Kualitas: benar cepat = 5, benar = 4, benar dengan ragu = 3, salah = 0–2.
- Jika `quality < 3`: `repetitions = 0`, `interval_days = 1` (ulang besok).
- Jika `quality >= 3`:
  - `repetitions == 0` → interval 1 hari
  - `repetitions == 1` → interval 6 hari
  - selain itu → `interval = round(interval * ease_factor)`
  - `ease_factor = max(1.3, ease + (0.1 - (5-q)*(0.08 + (5-q)*0.02)))`
- `due_date = current_date + interval_days`.

```sql
create function public.update_srs(p_user uuid, p_vocab uuid, p_quality int)
returns void language plpgsql security definer set search_path = public as $$
declare r record; new_ease numeric; new_int int; new_rep int;
begin
  insert into public.user_vocab_srs(user_id, vocab_id)
    values (p_user, p_vocab) on conflict do nothing;
  select * into r from public.user_vocab_srs where user_id=p_user and vocab_id=p_vocab for update;

  if p_quality < 3 then
    new_rep := 0; new_int := 1; new_ease := r.ease_factor;
  else
    new_ease := greatest(1.3, r.ease_factor + (0.1 - (5-p_quality)*(0.08 + (5-p_quality)*0.02)));
    if r.repetitions = 0 then new_int := 1;
    elsif r.repetitions = 1 then new_int := 6;
    else new_int := round(r.interval_days * new_ease); end if;
    new_rep := r.repetitions + 1;
  end if;

  update public.user_vocab_srs
    set ease_factor=new_ease, interval_days=new_int, repetitions=new_rep,
        due_date=current_date + new_int, last_reviewed=now()
    where user_id=p_user and vocab_id=p_vocab;
end; $$;
```

Soal review (mode latihan/ulang, F16) diambil dari kosakata dengan `due_date <= current_date`, **diprioritaskan yang `human_validated`** agar review menguatkan konten yang sudah benar.

---

## 9. API: Route Handlers & Server Actions

Konvensi: mutasi memakai **Server Actions** (form/intent dari React); pembacaan publik & integrasi memakai **Route Handlers** (`app/api/.../route.ts`). Semua input divalidasi dengan **Zod**. Identitas dari sesi Supabase (`auth.uid()`), tidak dipercaya dari body.

| Aksi / Endpoint              | Metode             | Input                                                          | Output                                                                                 | Validasi & Catatan                                                                                                              |
| ---------------------------- | ------------------ | -------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `getCoursePath`              | Server Action      | `courseId`                                                     | units+lessons + status unlock + progres                                                | Lesson terkunci ditandai; tidak menyaring berdasar validasi konten                                                              |
| `getLesson`                  | Server Action      | `lessonId`                                                     | lesson + questions + answer_options + `validation_status` tiap item + signed audio URL | Cek unlock; sertakan status validasi untuk indikator UI                                                                         |
| `submitAnswer`               | Server Action      | `questionId`, `selectedOptionId?`, `answerText?`, `responseMs` | `isCorrect`, `heartsLeft`, `xpGained`                                                  | Kebenaran **dihitung di server** (bandingkan dengan DB); update `user_question_attempts`, hearts, SRS, `vocabulary.usage_count` |
| `completeLesson`             | Server Action      | `lessonId`, `accuracy`                                         | `xpGained`, `newStreak`, `unlockedAchievements[]`                                      | Panggil `award_xp` + `touch_streak`; cek achievements; transaksi tunggal                                                        |
| `getHearts`                  | Route Handler GET  | —                                                              | `currentHearts`, `nextRefillAt`                                                        | Lazy refill via `get_hearts()`                                                                                                  |
| `getProfile`                 | Server Action      | —                                                              | profil + total XP + streak + badge                                                     | Hanya milik sendiri                                                                                                             |
| `getReviewSession`           | Server Action      | `limit?`                                                       | daftar soal dari kata `due`                                                            | Prioritas `human_validated`; pakai SRS                                                                                          |
| `getLeaderboard`             | Route Handler GET  | `scope=weekly\|alltime`, `limit`, `offset`                     | ranking                                                                                | Dari view; realtime opsional                                                                                                    |
| `flagContent`                | Server Action      | `vocabId?`, `questionId?`, `reason`                            | `flagId`                                                                               | Set item → `flagged`, `flag_count += 1`                                                                                         |
| `validateContent`            | Server Action      | `vocabId`, `decision`, `corrections?`                          | status baru                                                                            | **Hanya `is_validator`**; tulis `vocab_revisions`, set `human_validated`/`rejected`                                             |
| `submitCommunityEdit`        | Server Action      | `vocabId`, `fields`, `note`                                    | `revisionId`                                                                           | Fase 2; masuk `vocab_revisions` (belum applied)                                                                                 |
| `generateContent` (internal) | Route Handler POST | `topic`, `count`, `dialectHint`                                | item draft tersimpan `ai_generated`                                                    | **Service-role only**; lihat §10                                                                                                |
| `generateTTS` (internal)     | Route Handler POST | `vocabId`                                                      | `audioAssetId`                                                                         | Service-role; simpan ke Storage                                                                                                 |

**Contoh kontrak `submitAnswer` (TypeScript/Zod):**

```ts
const SubmitAnswer = z.object({
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid().optional(),
  answerText: z.string().max(500).optional(),
  responseMs: z.number().int().nonnegative(),
});
// Output:
type SubmitAnswerResult = {
  isCorrect: boolean;
  heartsLeft: number;
  xpGained: number;
  correctAnswer?: string; // dikirim hanya setelah dijawab
};
```

Server `submitAnswer` melakukan, dalam transaksi: ambil soal+jawaban benar dari DB → bandingkan → jika salah `current_hearts -= 1` → `update_srs(quality)` → `vocabulary.usage_count += 1` → kembalikan hasil. **Tidak pernah** menerima `isCorrect` dari klien.

---

## 10. Integrasi Gemini (Google Gen AI SDK)

> Gemini adalah **generator utama** konten (sesuai AI-first), berjalan di **job produksi**, bukan per-request pengguna.

### 10.1 Use Case

| Use case                                                | Fase   | Output disimpan sebagai                      |
| ------------------------------------------------------- | ------ | -------------------------------------------- |
| Generasi kosakata Banjar–Indonesia + contoh kalimat     | MVP    | `vocabulary` (`ai_generated`)                |
| Generasi varian soal dari kata yang **sudah ada di DB** | MVP    | `questions` + `answer_options`               |
| TTS audio Banjar                                        | MVP    | `audio_assets` (`ai_tts`, `ai_generated`)    |
| Generasi prompt aset visual (deskripsi)                 | MVP    | metadata aset (detail di PRD Aset Desain)    |
| Personalisasi urutan review                             | Fase 3 | rekomendasi (tidak menulis kebenaran konten) |

### 10.2 Prompt Template (anti-halusinasi)

System prompt menegaskan kejujuran ketidaktahuan dan output JSON terstruktur:

```text
Anda membantu membuat materi belajar bahasa Banjar (Kalimantan Selatan), sebuah
low-resource language. AKURASI lebih penting daripada kelengkapan.
ATURAN:
- JANGAN mengarang kata Banjar. Jika tidak yakin sebuah kata benar, set "ai_confidence"
  rendah (<0.5) dan jelaskan keraguan di "ai_notes".
- Jangan mencampur bahasa Melayu/Indonesia umum lalu mengklaimnya sebagai Banjar.
- Beri label dialek "hulu", "kuala", atau "unknown".
- Keluarkan HANYA JSON valid sesuai skema. Tanpa teks lain.

Skema:
{ "items": [ { "banjar": str, "indonesian": str, "example_banjar": str,
  "dialect": "hulu|kuala|unknown", "ai_confidence": 0..1, "ai_notes": str } ] }
```

Untuk **generasi soal**, input adalah daftar kata dari DB (bukan ide bebas), sehingga jawaban benar selalu merujuk record nyata; distraktor diminta dari kata lain yang juga ada di DB.

### 10.3 Guardrail

- **Structured output:** gunakan `responseMimeType: "application/json"` + `responseSchema`. Parse aman; tolak jika JSON invalid.
- **Confidence gating:** item `ai_confidence < 0.5` ditandai jelas dan dinaikkan prioritas validasi; tidak dijadikan jawaban benar soal `multiple_choice` sebelum disandingkan item lain.
- **Soal hanya dari kata tervalidasi/tersimpan:** generasi soal mengonsumsi `vocabulary` yang sudah ada; tidak mengarang kata runtime.
- **Dedup:** cek `banjar`+`indonesian` sebelum insert (hindari duplikat).
- **No runtime user-facing generation:** pengguna tidak memicu Gemini langsung (kecuali fitur personalisasi fase lanjut yang tidak menulis konten kebenaran).

### 10.4 Rate Limiting & Biaya (R4)

- Generasi **batch** terjadwal (job), bukan per-request → biaya terprediksi.
- **Caching agresif** hasil teks & audio di DB/Storage; tidak regenerate bila sudah ada.
- **Anggaran per fase**: kuota harian token & jumlah TTS dibatasi env var; job berhenti saat plafon tercapai.
- **Antrian + backoff** untuk 429; retry eksponensial.
- Modul `lib/ai/gemini.ts` membungkus SDK → memudahkan ganti model/vendor (R9).

```ts
import { GoogleGenAI } from "@google/genai";
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function generateVocab(topic: string, count: number) {
  const res = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: `Topik: ${topic}. Hasilkan ${count} item.`,
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: VOCAB_SCHEMA,
    },
  });
  return safeParse(res.text); // validasi Zod, tandai ai_generated
}
```

---

## 11. Realtime (Supabase)

Fitur yang memakai Realtime:

| Fitur                                  | Mekanisme                                                   | Catatan                                                            |
| -------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| **Leaderboard liga (Fase 3)**          | Realtime pada perubahan agregat XP mingguan                 | Throttle update; broadcast peringkat, bukan tiap event             |
| **Status validasi live**               | Realtime subscribe perubahan `vocabulary.validation_status` | UI memperbarui badge `ai_generated → human_validated` tanpa reload |
| **Antrean validasi (panel validator)** | Realtime pada `content_flags` & `vocabulary`                | Validator melihat laporan masuk seketika                           |

Realtime **tidak** dipakai untuk gamifikasi inti MVP (XP/streak/hearts) demi kesederhanaan; itu request-response. Channel dibatasi RLS (pengguna hanya menerima perubahan yang berhak dilihat).

---

## 12. Keamanan

- **RLS aktif di semua tabel**; default deny, allow eksplisit (§6).
- **Mutasi nilai (XP/streak/hearts/SRS)** hanya via function `security definer` / `service_role`; klien tak bisa menulis langsung.
- **Service role key** hanya di server (Route Handler / job), tidak pernah ke klien.
- **Validasi input Zod** di setiap Server Action/endpoint; sanitasi teks laporan.
- **Storage privat** (audio/aset) via **signed URL** berdurasi; bucket tidak publik penuh.
- **Rate limit** endpoint publik (mis. `flagContent`, `submitAnswer`) untuk cegah abuse.
- **Ruang komunitas (Fase 2):** moderasi, `vocab_revisions` (versioning), **rollback**, reputasi kontributor, persetujuan akhir **pemilik produk** sebelum status naik ke `human_validated` (R7).
- **Prinsip data minimum** & kepatuhan privasi (R10): hanya simpan data yang perlu.

---

## 13. Migrasi & Seeding

### 13.1 Migrasi

- **Supabase CLI migrations** (`supabase/migrations/*.sql`), versioned di git. Urutan: extensions & enums → tabel inti → FK lanjutan (audio) → functions/triggers → RLS policies → views.
- Setiap perubahan skema = file migrasi baru; tidak edit migrasi lama yang sudah deploy.
- `updated_at` dipelihara via trigger generik `set_updated_at()`.

### 13.2 Seeding Awal (MVP)

Sesuai PRD Master (MVP **minimal 2 tema**):

1. 1 `course` ("Banjar untuk Pemula").
2. 2 `units` tema: **Salam & Sapaan**, **Keluarga**.
3. Kosakata awal digenerasi via job Gemini → tersimpan `ai_generated` (status transparan).
4. Soal dibangun dari kosakata tersebut (tipe inti).
5. Audio TTS digenerasi untuk kosakata frekuensi tinggi.
6. Achievements dasar (`first_lesson`, `streak_7`, `streak_30`).

```sql
-- Contoh seed achievements
insert into public.achievements (code, kind, title, threshold, icon_key) values
  ('first_lesson', 'lessons_count', 'Langkah Pertama', 1, 'sprout'),
  ('streak_7',     'streak',        'Konsisten 7 Hari', 7, 'fire'),
  ('streak_30',    'streak',        'Sebulan Tekun',   30, 'crown');
```

> **Penting:** seed kosakata **tidak** ditulis manual sebagai "kebenaran"; ia masuk `ai_generated` dan menunggu validasi bertahap — konsisten dengan AI-first. Validator (pemilik) memprioritaskan validasi kata tema awal karena `usage_count` akan tinggi.

---

## 14. Lampiran

### 14.1 Ringkasan Tabel

| Domain     | Tabel                                                                                |
| ---------- | ------------------------------------------------------------------------------------ |
| Pengguna   | `profiles`                                                                           |
| Kurikulum  | `courses`, `units`, `lessons`, `lesson_vocabulary`                                   |
| Konten     | `vocabulary`, `questions`, `answer_options`, `audio_assets`                          |
| Progres    | `user_lesson_progress`, `user_question_attempts`                                     |
| Gamifikasi | `user_xp`, `xp_events`, `streaks`, `hearts`, `achievements`, `user_achievements`     |
| SRS        | `user_vocab_srs`                                                                     |
| Validasi   | `content_flags`, `vocab_revisions`                                                   |
| View       | `leaderboard_alltime` (matview), `leaderboard_weekly`, `vocabulary_validation_queue` |

### 14.2 Keputusan yang Diturunkan dari PRD Master

- Audio = **TTS AI**, bukan rekaman penutur asli (skema siap menampung rekaman manusia kelak).
- Semua konten **tayang** dengan `validation_status`; query tidak menyaring berdasar validasi.
- Validator akhir = **pemilik produk** (`is_validator = true`).
- Dialek = **label metadata**, bukan pemisah jalur belajar.

### 14.3 Diserahkan ke PRD Lain

- Tampilan indikator status validasi & UX lapor kesalahan → **PRD Frontend**.
- Prompt & kontrol kualitas visual AI (maskot/ilustrasi) → **PRD Aset Desain**.
- Angka final XP/heart-refill/streak-freeze → tuning bersama **PRD Frontend**.

### 14.4 Changelog

| Versi | Tanggal    | Perubahan                                                                                                                                                                         |
| ----- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| v1.0  | 2026-05-29 | Draft awal PRD Backend & Database, selaras PRD Master v1.1 (AI-first): skema lengkap, RLS, gamifikasi server, SRS SM-2, integrasi Gemini + guardrail, realtime, migrasi & seeding |

---

_Dokumen ini adalah PRD turunan di bawah PRD Master Bapandir. Untuk konflik prinsip/arah, PRD Master menang; untuk detail teknis backend/database, dokumen ini menang._
