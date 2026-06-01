-- F0-10: DB Migration - RLS Policies and Views

-- ==========================================
-- 1. Enable Row Level Security (RLS)
-- ==========================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_vocabulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.answer_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audio_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_question_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_xp ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hearts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_vocab_srs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocab_revisions ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 2. Define RLS Security Policies
-- ==========================================

-- 2.1 Profiles Policies
CREATE POLICY select_profiles ON public.profiles
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY update_profiles ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- 2.2 Curriculum Policies (Read published content only)
CREATE POLICY select_courses ON public.courses
  FOR SELECT TO authenticated, anon
  USING (is_published = true);

CREATE POLICY select_units ON public.units
  FOR SELECT TO authenticated, anon
  USING (is_published = true);

CREATE POLICY select_lessons ON public.lessons
  FOR SELECT TO authenticated, anon
  USING (is_published = true);

CREATE POLICY select_lesson_vocabulary ON public.lesson_vocabulary
  FOR SELECT TO authenticated, anon
  USING (EXISTS (
    SELECT 1 FROM public.lessons l
    WHERE l.id = lesson_id AND l.is_published = true
  ));

CREATE POLICY select_questions ON public.questions
  FOR SELECT TO authenticated, anon
  USING (EXISTS (
    SELECT 1 FROM public.lessons l
    WHERE l.id = lesson_id AND l.is_published = true
  ));

CREATE POLICY select_answer_options ON public.answer_options
  FOR SELECT TO authenticated, anon
  USING (EXISTS (
    SELECT 1 FROM public.questions q
    JOIN public.lessons l ON l.id = q.lesson_id
    WHERE q.id = question_id AND l.is_published = true
  ));

-- 2.3 Achievements Policies
CREATE POLICY select_achievements ON public.achievements
  FOR SELECT TO authenticated, anon
  USING (true);

-- 2.4 Vocabulary & Audio Assets Policies
CREATE POLICY select_vocabulary ON public.vocabulary
  FOR SELECT TO authenticated, anon
  USING (true);

CREATE POLICY select_audio_assets ON public.audio_assets
  FOR SELECT TO authenticated, anon
  USING (true);

-- 2.5 User Private Data (SELECT owned data, direct mutations strictly blocked)
CREATE POLICY select_user_lesson_progress ON public.user_lesson_progress
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY select_user_question_attempts ON public.user_question_attempts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY select_user_xp ON public.user_xp
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY select_xp_events ON public.xp_events
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY select_streaks ON public.streaks
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY select_hearts ON public.hearts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY select_user_achievements ON public.user_achievements
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY select_user_vocab_srs ON public.user_vocab_srs
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- 2.6 Content Flags (Submit flag, read self/validator)
CREATE POLICY insert_content_flags ON public.content_flags
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY select_content_flags ON public.content_flags
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id OR 
    (SELECT is_validator FROM public.profiles WHERE id = auth.uid()) = true
  );

-- 2.7 Vocabulary Revisions (Validator-only access)
CREATE POLICY select_vocab_revisions ON public.vocab_revisions
  FOR SELECT TO authenticated
  USING (
    auth.uid() = editor_id OR 
    (SELECT is_validator FROM public.profiles WHERE id = auth.uid()) = true
  );

CREATE POLICY insert_vocab_revisions ON public.vocab_revisions
  FOR INSERT TO authenticated
  WITH CHECK ((SELECT is_validator FROM public.profiles WHERE id = auth.uid()) = true);

CREATE POLICY update_vocab_revisions ON public.vocab_revisions
  FOR UPDATE TO authenticated
  USING ((SELECT is_validator FROM public.profiles WHERE id = auth.uid()) = true)
  WITH CHECK ((SELECT is_validator FROM public.profiles WHERE id = auth.uid()) = true);


-- ==========================================
-- 3. Define Database Views & Materialized Views
-- ==========================================

-- 3.1 leaderboard_alltime (Materialized View)
-- Caches user aggregate XP, ordered descending
CREATE MATERIALIZED VIEW public.leaderboard_alltime AS
SELECT 
  p.id AS user_id,
  p.username,
  p.display_name,
  p.avatar_url,
  COALESCE(x.total_xp, 0) AS total_xp
FROM public.profiles p
LEFT JOIN public.user_xp x ON p.id = x.user_id
ORDER BY total_xp DESC;

-- Unique index required for CONCURRENT refresh
CREATE UNIQUE INDEX idx_leaderboard_alltime_user ON public.leaderboard_alltime(user_id);

-- Helper function to refresh leaderboard_alltime concurrently
CREATE OR REPLACE FUNCTION public.refresh_leaderboard_alltime()
RETURNS void AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY public.leaderboard_alltime;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 3.2 leaderboard_weekly (Standard View)
-- Calculates weekly XP start from Monday in Asia/Makassar (WITA) timezone
CREATE OR REPLACE VIEW public.leaderboard_weekly AS
SELECT 
  p.id AS user_id,
  p.username,
  p.display_name,
  p.avatar_url,
  COALESCE(SUM(e.amount), 0)::bigint AS weekly_xp
FROM public.profiles p
LEFT JOIN public.xp_events e ON p.id = e.user_id AND e.created_at >= date_trunc('week', now() AT TIME ZONE 'Asia/Makassar')
GROUP BY p.id, p.username, p.display_name, p.avatar_url
ORDER BY weekly_xp DESC;


-- 3.3 vocabulary_validation_queue (Standard View)
-- Secure queue for validators containing unverified/flagged words
CREATE OR REPLACE VIEW public.vocabulary_validation_queue AS
SELECT v.*
FROM public.vocabulary v
WHERE v.validation_status IN ('ai_generated', 'flagged')
  AND EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.is_validator = true
  )
ORDER BY 
  CASE WHEN v.validation_status = 'flagged' THEN 1 ELSE 2 END ASC,
  v.flag_count DESC,
  v.usage_count DESC,
  v.created_at ASC;


-- ==========================================
-- 4. Grant Access Rights on Views
-- ==========================================

GRANT SELECT ON public.leaderboard_alltime TO authenticated, anon;
GRANT SELECT ON public.leaderboard_weekly TO authenticated, anon;
GRANT SELECT ON public.vocabulary_validation_queue TO authenticated;
