-- F0-09: DB Migration - Functions and Triggers for Gamification & SRS

-- 1. Generic updated_at trigger function
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply set_updated_at trigger to existing core tables
CREATE TRIGGER trigger_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trigger_vocabulary_updated_at
  BEFORE UPDATE ON public.vocabulary
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trigger_user_lesson_progress_updated_at
  BEFORE UPDATE ON public.user_lesson_progress
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trigger_user_xp_updated_at
  BEFORE UPDATE ON public.user_xp
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trigger_streaks_updated_at
  BEFORE UPDATE ON public.streaks
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trigger_hearts_updated_at
  BEFORE UPDATE ON public.hearts
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();


-- 2. New user profile initialization trigger function
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
  v_username text;
  v_display_name text;
  v_motivation text;
  v_avatar_url text;
  v_timezone text;
BEGIN
  v_username := coalesce(
    new.raw_user_meta_data->>'username',
    substring(new.email from '^[^@]+')
  );
  -- Sanitize username (keep only alphanumeric and underscores)
  v_username := regexp_replace(v_username, '[^a-zA-Z0-9_]', '', 'g');
  if char_length(v_username) < 3 then
    v_username := v_username || 'user';
  end if;
  if char_length(v_username) > 24 then
    v_username := substring(v_username from 1 for 24);
  end if;

  v_display_name := coalesce(
    new.raw_user_meta_data->>'display_name',
    new.raw_user_meta_data->>'name',
    v_username
  );
  v_motivation := new.raw_user_meta_data->>'motivation';
  v_avatar_url := new.raw_user_meta_data->>'avatar_url';
  v_timezone := coalesce(new.raw_user_meta_data->>'timezone', 'Asia/Makassar');

  -- Handle potential username collision by appending random hex suffix
  LOOP
    BEGIN
      INSERT INTO public.profiles (id, username, display_name, avatar_url, motivation)
      VALUES (
        new.id,
        v_username,
        v_display_name,
        v_avatar_url,
        v_motivation
      );
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      v_username := substring(v_username from 1 for 18) || substring(gen_random_uuid()::text from 1 for 6);
    END;
  END LOOP;

  -- Initialize gamification tables for the new user
  INSERT INTO public.user_xp (user_id, total_xp)
  VALUES (new.id, 0);

  INSERT INTO public.streaks (user_id, current_streak, longest_streak, last_active_date, streak_freezes, timezone)
  VALUES (new.id, 0, 0, NULL, 0, v_timezone);

  INSERT INTO public.hearts (user_id, current_hearts, max_hearts, last_refill_at)
  VALUES (new.id, 5, 5, NOW());

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Attach on_auth_user_created trigger to auth.users table
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();


-- 3. Time-based passive hearts refill function
CREATE OR REPLACE FUNCTION public.get_hearts(p_user_id uuid, p_heart_refill_minutes int default 30)
RETURNS TABLE (
  user_id uuid,
  current_hearts int,
  max_hearts int,
  last_refill_at timestamptz,
  updated_at timestamptz,
  seconds_until_next_refill double precision
) AS $$
DECLARE
  v_current_hearts int;
  v_max_hearts int;
  v_last_refill_at timestamptz;
  v_updated_at timestamptz;
  v_seconds_passed double precision;
  v_refill_seconds int;
  v_hearts_gained int;
  v_new_hearts int;
  v_new_refill_at timestamptz;
BEGIN
  -- Retrieve the user's current hearts state
  SELECT h.current_hearts, h.max_hearts, h.last_refill_at, h.updated_at
  INTO v_current_hearts, v_max_hearts, v_last_refill_at, v_updated_at
  FROM public.hearts h
  WHERE h.user_id = p_user_id;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_refill_seconds := p_heart_refill_minutes * 60;

  IF v_current_hearts < v_max_hearts THEN
    v_seconds_passed := extract(epoch from (now() - v_last_refill_at));
    v_hearts_gained := floor(v_seconds_passed / v_refill_seconds)::int;

    IF v_hearts_gained > 0 THEN
      v_new_hearts := least(v_max_hearts, v_current_hearts + v_hearts_gained);
      
      IF v_new_hearts = v_max_hearts THEN
        v_new_refill_at := now();
      ELSE
        -- Retain any progress towards the next heart refill interval
        v_new_refill_at := v_last_refill_at + (v_hearts_gained * v_refill_seconds * interval '1 second');
      END IF;

      UPDATE public.hearts h
      SET current_hearts = v_new_hearts,
          last_refill_at = v_new_refill_at
      WHERE h.user_id = p_user_id
      RETURNING h.current_hearts, h.last_refill_at, h.updated_at
      INTO v_current_hearts, v_last_refill_at, v_updated_at;
    END IF;
  END IF;

  -- Calculate remaining seconds until the next heart refill occurs
  IF v_current_hearts >= v_max_hearts THEN
    seconds_until_next_refill := 0;
  ELSE
    seconds_until_next_refill := v_refill_seconds - (extract(epoch from (now() - v_last_refill_at))::bigint % v_refill_seconds);
  END IF;

  user_id := p_user_id;
  current_hearts := v_current_hearts;
  max_hearts := v_max_hearts;
  last_refill_at := v_last_refill_at;
  updated_at := v_updated_at;
  
  RETURN NEXT;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 4. Server-authoritative award_xp function
CREATE OR REPLACE FUNCTION public.award_xp(
  p_user_id uuid,
  p_amount int,
  p_reason text,
  p_lesson_id uuid default null
)
RETURNS bigint AS $$
DECLARE
  v_new_total bigint;
BEGIN
  -- If XP amount is invalid, return the current total XP unchanged
  IF p_amount <= 0 THEN
    SELECT total_xp INTO v_new_total FROM public.user_xp WHERE user_id = p_user_id;
    RETURN coalesce(v_new_total, 0);
  END IF;

  -- Log the XP earning event
  INSERT INTO public.xp_events (user_id, amount, reason, lesson_id)
  VALUES (p_user_id, p_amount, p_reason, p_lesson_id);

  -- Upsert total XP in user_xp
  INSERT INTO public.user_xp (user_id, total_xp)
  VALUES (p_user_id, p_amount)
  ON CONFLICT (user_id) DO UPDATE
  SET total_xp = public.user_xp.total_xp + p_amount
  RETURNING total_xp INTO v_new_total;

  RETURN v_new_total;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 5. Timezone-aware touch_streak function with streak freeze protection
CREATE OR REPLACE FUNCTION public.touch_streak(
  p_user_id uuid,
  p_timezone text default null
)
RETURNS public.streaks AS $$
DECLARE
  v_timezone text;
  v_local_today date;
  v_streak public.streaks;
BEGIN
  -- Retrieve user's current streak info
  SELECT * INTO v_streak FROM public.streaks WHERE user_id = p_user_id;

  IF NOT FOUND THEN
    -- Fallback in case streak row is missing: initialize active streak starting today
    v_timezone := coalesce(p_timezone, 'Asia/Makassar');
    v_local_today := (now() at time zone v_timezone)::date;
    
    INSERT INTO public.streaks (user_id, current_streak, longest_streak, last_active_date, streak_freezes, timezone)
    VALUES (p_user_id, 1, 1, v_local_today, 0, v_timezone)
    RETURNING * INTO v_streak;
    
    RETURN v_streak;
  END IF;

  v_timezone := coalesce(p_timezone, v_streak.timezone, 'Asia/Makassar');
  v_local_today := (now() at time zone v_timezone)::date;

  IF v_streak.last_active_date IS NULL THEN
    -- First time the user is actively completing content
    v_streak.current_streak := 1;
    v_streak.longest_streak := greatest(v_streak.longest_streak, 1);
    v_streak.last_active_date := v_local_today;
  ELSIF v_streak.last_active_date = v_local_today THEN
    -- Already logged activity today, update timezone preference if changed
    v_streak.timezone := v_timezone;
  ELSIF v_streak.last_active_date = v_local_today - 1 THEN
    -- Consecutive active day, increment the streak count
    v_streak.current_streak := v_streak.current_streak + 1;
    v_streak.longest_streak := greatest(v_streak.longest_streak, v_streak.current_streak);
    v_streak.last_active_date := v_local_today;
    v_streak.timezone := v_timezone;
  ELSIF v_streak.last_active_date = v_local_today - 2 AND v_streak.streak_freezes > 0 THEN
    -- Missed yesterday, but saved by an active streak freeze item
    v_streak.streak_freezes := v_streak.streak_freezes - 1;
    v_streak.current_streak := v_streak.current_streak + 1;
    v_streak.longest_streak := greatest(v_streak.longest_streak, v_streak.current_streak);
    v_streak.last_active_date := v_local_today;
    v_streak.timezone := v_timezone;
  ELSE
    -- Streak broken (missed multiple days or no streak freeze available), reset streak
    v_streak.current_streak := 1;
    v_streak.last_active_date := v_local_today;
    v_streak.timezone := v_timezone;
  END IF;

  UPDATE public.streaks
  SET current_streak = v_streak.current_streak,
      longest_streak = v_streak.longest_streak,
      last_active_date = v_streak.last_active_date,
      streak_freezes = v_streak.streak_freezes,
      timezone = v_streak.timezone
  WHERE user_id = p_user_id
  RETURNING * INTO v_streak;

  RETURN v_streak;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 6. Spaced Repetition System (SRS) update function using SM-2 algorithm
CREATE OR REPLACE FUNCTION public.update_srs(
  p_user_id uuid,
  p_vocab_id uuid,
  p_is_correct boolean
)
RETURNS public.user_vocab_srs AS $$
DECLARE
  v_srs public.user_vocab_srs;
  v_ease_factor numeric(4,2);
  v_interval_days int;
  v_repetitions int;
  v_due_date date;
BEGIN
  -- Fetch existing SRS progress or initialize base defaults
  SELECT * INTO v_srs
  FROM public.user_vocab_srs
  WHERE user_id = p_user_id AND vocab_id = p_vocab_id;

  IF NOT FOUND THEN
    v_ease_factor := 2.50;
    v_interval_days := 0;
    v_repetitions := 0;
  ELSE
    v_ease_factor := v_srs.ease_factor;
    v_interval_days := v_srs.interval_days;
    v_repetitions := v_srs.repetitions;
  END IF;

  IF p_is_correct THEN
    IF v_repetitions = 0 THEN
      v_interval_days := 1;
    ELSIF v_repetitions = 1 THEN
      v_interval_days := 6;
    ELSE
      v_interval_days := round(v_interval_days * v_ease_factor)::int;
    END IF;
    
    v_repetitions := v_repetitions + 1;
    v_ease_factor := least(2.50, v_ease_factor + 0.10);
  ELSE
    -- Fail/Forget: Reset repetitions sequence, schedule for tomorrow, decay ease factor
    v_repetitions := 0;
    v_interval_days := 1;
    v_ease_factor := greatest(1.30, v_ease_factor - 0.20);
  END IF;

  v_due_date := current_date + v_interval_days;

  INSERT INTO public.user_vocab_srs (user_id, vocab_id, ease_factor, interval_days, repetitions, due_date, last_reviewed)
  VALUES (p_user_id, p_vocab_id, v_ease_factor, v_interval_days, v_repetitions, v_due_date, now())
  ON CONFLICT (user_id, vocab_id) DO UPDATE
  SET ease_factor = EXCLUDED.ease_factor,
      interval_days = EXCLUDED.interval_days,
      repetitions = EXCLUDED.repetitions,
      due_date = EXCLUDED.due_date,
      last_reviewed = EXCLUDED.last_reviewed
  RETURNING * INTO v_srs;

  RETURN v_srs;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
