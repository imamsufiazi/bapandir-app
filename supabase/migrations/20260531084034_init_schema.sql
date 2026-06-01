-- F0-07: DB Migration - Extensions, Enums, and Core Tables

-- 1. Extensions
create extension if not exists "pgcrypto";   -- gen_random_uuid()
create extension if not exists "pg_trgm";     -- Fast text search on vocabulary/username

-- 2. Enums
create type public.validation_status as enum ('ai_generated', 'flagged', 'human_validated', 'rejected');
create type public.dialect_label    as enum ('hulu', 'kuala', 'unknown');
create type public.question_type    as enum ('multiple_choice', 'match_pairs', 'arrange_words', 'listen_choose', 'fill_blank');
create type public.content_source   as enum ('ai_gemini', 'human', 'community');
create type public.flag_status       as enum ('open', 'reviewing', 'resolved', 'dismissed');
create type public.achievement_kind as enum ('streak', 'xp', 'theme_complete', 'lessons_count', 'perfect_lesson');
create type public.audio_source     as enum ('ai_tts', 'human_recording');

-- 3. Profiles (references auth.users)
create table public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text unique not null check (char_length(username) between 3 and 24),
  display_name  text,
  avatar_url    text,
  motivation    text,                               -- Motivation from onboarding
  learn_goal_xp_daily int not null default 30 check (learn_goal_xp_daily > 0),
  is_validator  boolean not null default false,     -- Validator role for validation
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create index idx_profiles_username on public.profiles using gin (username gin_trgm_ops);

-- 4. Curriculum
create table public.courses (
  id           uuid primary key default gen_random_uuid(),
  slug         text unique not null,
  title        text not null,                       -- e.g. "Banjar untuk Pemula"
  source_lang  text not null default 'id',
  target_lang  text not null default 'bjn',
  is_published boolean not null default false,
  created_at   timestamptz not null default now()
);

create table public.units (
  id          uuid primary key default gen_random_uuid(),
  course_id   uuid not null references public.courses(id) on delete cascade,
  title       text not null,                        -- e.g. "Salam & Sapaan"
  description text,
  sort_order  int not null,                         -- Sort order within course
  is_published boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (course_id, sort_order)
);
create index idx_units_course on public.units(course_id);

create table public.lessons (
  id          uuid primary key default gen_random_uuid(),
  unit_id     uuid not null references public.units(id) on delete cascade,
  title       text not null,
  sort_order  int not null,                         -- Sort order within unit (for unlocking)
  xp_reward   int not null default 10 check (xp_reward >= 0),
  is_published boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (unit_id, sort_order)
);
create index idx_lessons_unit on public.lessons(unit_id);

-- 5. Vocabulary
create table public.vocabulary (
  id                uuid primary key default gen_random_uuid(),
  banjar            text not null,                  -- Banjar word/phrase
  indonesian        text not null,                  -- Indonesian translation
  example_banjar    text,                           -- Example sentence in Banjar
  example_indonesian text,                          -- Example sentence in Indonesian
  dialect           public.dialect_label not null default 'unknown',
  pos               text,                           -- Part of speech
  cultural_note     text,                           -- Cultural note

  -- Anti-hallucination & validation
  source            public.content_source not null default 'ai_gemini',
  validation_status public.validation_status not null default 'ai_generated',
  ai_confidence     numeric(3,2) check (ai_confidence between 0 and 1),
  ai_model          text,                           -- e.g. "gemini-2.x"
  ai_notes          text,                           -- Ambiguity/uncertainty notes from AI
  validated_by      uuid references public.profiles(id) on delete set null,
  validated_at      timestamptz,

  -- Validation priority formulas
  usage_count       int not null default 0,         -- Times appeared in answered questions
  flag_count        int not null default 0,

  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index idx_vocab_status   on public.vocabulary(validation_status);
create index idx_vocab_dialect  on public.vocabulary(dialect);
create index idx_vocab_banjar_trgm on public.vocabulary using gin (banjar gin_trgm_ops);
create index idx_vocab_priority on public.vocabulary(validation_status, usage_count desc);

-- N:N Lesson to Vocabulary
create table public.lesson_vocabulary (
  lesson_id  uuid not null references public.lessons(id) on delete cascade,
  vocab_id   uuid not null references public.vocabulary(id) on delete cascade,
  sort_order int not null default 0,
  primary key (lesson_id, vocab_id)
);

-- 6. Questions
create table public.questions (
  id            uuid primary key default gen_random_uuid(),
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  vocab_id      uuid references public.vocabulary(id) on delete set null, -- Word being tested
  type          public.question_type not null,
  prompt        text not null,                       -- Instruction/prompt text
  audio_id      uuid,                                -- For listen_choose (constraint added in F0-08)
  correct_answer text,                               -- For arrange_words / fill_blank
  sort_order    int not null default 0,
  source        public.content_source not null default 'ai_gemini',
  validation_status public.validation_status not null default 'ai_generated',
  ai_confidence numeric(3,2) check (ai_confidence between 0 and 1),
  created_at    timestamptz not null default now()
);
create index idx_questions_lesson on public.questions(lesson_id);

-- Answer Options
create table public.answer_options (
  id          uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  label       text not null,                         -- Option text
  is_correct  boolean not null default false,
  sort_order  int not null default 0,
  vocab_id    uuid references public.vocabulary(id) on delete set null -- Distractor vocabulary (anti-hallucination)
);
create index idx_options_question on public.answer_options(question_id);

-- 7. User Progress
create table public.user_lesson_progress (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references public.profiles(id) on delete cascade,
  lesson_id     uuid not null references public.lessons(id) on delete cascade,
  status        text not null default 'in_progress', -- in_progress | completed
  best_accuracy numeric(4,3),                        -- 0..1
  completed_at  timestamptz,
  updated_at    timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index idx_ulp_user on public.user_lesson_progress(user_id);

-- User Question Attempts
create table public.user_question_attempts (
  id          bigint generated always as identity primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  is_correct  boolean not null,
  answered_at timestamptz not null default now()
);
create index idx_uqa_user_time on public.user_question_attempts(user_id, answered_at desc);

-- 8. Gamification
create table public.user_xp (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  total_xp   bigint not null default 0 check (total_xp >= 0),
  updated_at timestamptz not null default now()
);

create table public.xp_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  amount     int not null,
  reason     text not null,                          -- 'lesson_complete' | 'correct_answer' | 'streak_bonus'
  lesson_id  uuid references public.lessons(id) on delete set null,
  created_at timestamptz not null default now()
);
create index idx_xp_events_user on public.xp_events(user_id, created_at desc);

create table public.streaks (
  user_id          uuid primary key references public.profiles(id) on delete cascade,
  current_streak   int not null default 0 check (current_streak >= 0),
  longest_streak   int not null default 0,
  last_active_date date,                             -- Last active date in user's timezone
  streak_freezes   int not null default 0,           -- Streak protection item count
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

create table public.achievements (
  id          uuid primary key default gen_random_uuid(),
  code        text unique not null,                  -- e.g. 'streak_7', 'first_lesson'
  kind        public.achievement_kind not null,
  title       text not null,
  description text,
  threshold   int,                                   -- Trigger threshold (e.g. 7 for 7 days streak)
  icon_key    text
);

create table public.user_achievements (
  user_id        uuid not null references public.profiles(id) on delete cascade,
  achievement_id uuid not null references public.achievements(id) on delete cascade,
  earned_at      timestamptz not null default now(),
  primary key (user_id, achievement_id)
);

-- 9. SRS (Spaced Repetition System)
create table public.user_vocab_srs (
  user_id        uuid not null references public.profiles(id) on delete cascade,
  vocab_id       uuid not null references public.vocabulary(id) on delete cascade,
  ease_factor    numeric(4,2) not null default 2.50, -- Ease factor (SM-2)
  interval_days  int not null default 0,
  repetitions    int not null default 0,
  due_date       date not null default current_date,
  last_reviewed  timestamptz,
  primary key (user_id, vocab_id)
);
create index idx_srs_due on public.user_vocab_srs(user_id, due_date);

-- 10. Validation & Feedback
create table public.content_flags (
  id          bigint generated always as identity primary key,
  user_id     uuid references public.profiles(id) on delete set null,
  vocab_id    uuid references public.vocabulary(id) on delete cascade,
  question_id uuid references public.questions(id) on delete cascade,
  reason      text not null,
  status      public.flag_status not null default 'open',
  created_at  timestamptz not null default now(),
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  check (vocab_id is not null or question_id is not null)
);
create index idx_flags_status on public.content_flags(status, created_at);

create table public.vocab_revisions (
  id          bigint generated always as identity primary key,
  vocab_id    uuid not null references public.vocabulary(id) on delete cascade,
  editor_id   uuid references public.profiles(id) on delete set null,
  banjar      text,
  indonesian  text,
  example_banjar text,
  dialect     public.dialect_label,
  note        text,
  is_applied  boolean not null default false,        -- Whether approved & applied
  created_at  timestamptz not null default now()
);
create index idx_revisions_vocab on public.vocab_revisions(vocab_id, created_at desc);
