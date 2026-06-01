-- F0-08: DB Migration - Audio Assets and Foreign Key on Questions

-- 1. Create public.audio_assets table
CREATE TABLE public.audio_assets (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vocab_id          uuid REFERENCES public.vocabulary(id) ON DELETE CASCADE,
  question_id       uuid REFERENCES public.questions(id) ON DELETE SET NULL,
  storage_path      text NOT NULL,                  -- path in Supabase Storage (bucket 'audio')
  source            public.audio_source NOT NULL DEFAULT 'ai_tts',
  ai_model          text,                           -- model TTS
  voice_id          text,                           -- preset voice
  duration_ms       int,
  validation_status public.validation_status NOT NULL DEFAULT 'ai_generated',
  validated_by      uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  validated_at      timestamptz,
  created_at        timestamptz NOT NULL DEFAULT now()
);

-- 2. Create index for searching audio assets by vocabulary ID
CREATE INDEX idx_audio_vocab ON public.audio_assets(vocab_id);

-- 3. Add constraint fk_questions_audio on public.questions table
ALTER TABLE public.questions
  ADD CONSTRAINT fk_questions_audio
  FOREIGN KEY (audio_id) REFERENCES public.audio_assets(id) ON DELETE SET NULL;

-- 4. Initialize storage buckets
-- 'audio' is private, 'illustrations' and 'animations' are public
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('audio', 'audio', false),
  ('illustrations', 'illustrations', true),
  ('animations', 'animations', true)
ON CONFLICT (id) DO NOTHING;
