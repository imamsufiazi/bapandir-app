"use server";

import { z } from "zod";
import { createServerClient, createServiceClient } from "@/lib/supabase/server";
import { env } from "@/lib/utils/env";
import { ValidationStatus, QuestionType, Lesson } from "@/types";

export interface LessonWithPathInfo {
  id: string;
  title: string;
  sort_order: number;
  xp_reward: number;
  completed: boolean;
  unlocked: boolean;
  best_accuracy: number | null;
}

export interface UnitWithPathInfo {
  id: string;
  title: string;
  description: string | null;
  sort_order: number;
  lessons: LessonWithPathInfo[];
}

export interface QuestionWithPayload {
  id: string;
  type: QuestionType;
  prompt: string;
  correct_answer: string | null;
  sort_order: number;
  validation_status: ValidationStatus;
  ai_confidence: number | null;
  audio_url: string | null;
  audio_validation_status: ValidationStatus | null;
  answer_options: {
    id: string;
    label: string;
    is_correct: boolean;
    sort_order: number;
    vocab_id: string | null;
  }[];
}

export interface LessonPayload {
  lesson: Lesson;
  questions: QuestionWithPayload[];
}

/**
 * Fetches the learning path for a course, calculating the progress and sequential unlock status
 * of each lesson for the currently authenticated user.
 */
export async function getCoursePath(courseId: string): Promise<UnitWithPathInfo[]> {
  const supabase = await createServerClient();

  // Get current authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Unauthorized: User session not found.");
  }

  // 1. Fetch all published units in the course, ordered by sort_order
  const { data: units, error: unitsError } = await supabase
    .from("units")
    .select("id, title, description, sort_order")
    .eq("course_id", courseId)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (unitsError) {
    throw new Error(`Failed to fetch units: ${unitsError.message}`);
  }

  if (!units || units.length === 0) {
    return [];
  }

  const unitIds = units.map((u) => u.id);

  // 2. Fetch all published lessons within those units, ordered by unit_id and sort_order
  const { data: lessons, error: lessonsError } = await supabase
    .from("lessons")
    .select("id, unit_id, title, sort_order, xp_reward")
    .in("unit_id", unitIds)
    .eq("is_published", true)
    .order("sort_order", { ascending: true });

  if (lessonsError) {
    throw new Error(`Failed to fetch lessons: ${lessonsError.message}`);
  }

  // 3. Fetch user progress for these lessons
  const { data: progress, error: progressError } = await supabase
    .from("user_lesson_progress")
    .select("lesson_id, status, best_accuracy")
    .eq("user_id", user.id);

  if (progressError) {
    throw new Error(`Failed to fetch user progress: ${progressError.message}`);
  }

  const progressMap = new Map<string, (typeof progress)[0]>();
  if (progress) {
    progress.forEach((p) => progressMap.set(p.lesson_id, p));
  }

  // Group lessons by unit_id and sort lessons within units
  const lessonsByUnit = new Map<string, typeof lessons>();
  if (lessons) {
    lessons.forEach((l) => {
      const group = lessonsByUnit.get(l.unit_id) || [];
      group.push(l);
      lessonsByUnit.set(l.unit_id, group);
    });
  }

  // Calculate unlock status sequentially across all units and lessons
  // Order of progression: Unit 1 (Lesson 1 -> Lesson 2 -> ...) -> Unit 2 (Lesson 1 -> ...)
  const sortedUnits = [...units].sort((a, b) => a.sort_order - b.sort_order);

  // Flatten all lessons in order to easily resolve sequential dependency
  const flatLessonsWithMetadata: {
    lesson: (typeof lessons)[0];
    completed: boolean;
    unlocked: boolean;
    best_accuracy: number | null;
  }[] = [];

  sortedUnits.forEach((u) => {
    const unitLessons = lessonsByUnit.get(u.id) || [];
    // Ensure lessons are sorted by sort_order within the unit
    unitLessons.sort((a, b) => a.sort_order - b.sort_order);

    unitLessons.forEach((l) => {
      const prog = progressMap.get(l.id);
      const completed = prog ? prog.status === "completed" : false;
      const bestAccuracy = prog ? (prog.best_accuracy ? Number(prog.best_accuracy) : null) : null;

      flatLessonsWithMetadata.push({
        lesson: l,
        completed,
        unlocked: false, // will be calculated below
        best_accuracy: bestAccuracy,
      });
    });
  });

  // Calculate sequential unlock status
  // - First lesson is always unlocked
  // - Subsequent lessons are unlocked if the preceding lesson is completed
  for (let i = 0; i < flatLessonsWithMetadata.length; i++) {
    if (i === 0) {
      flatLessonsWithMetadata[i].unlocked = true;
    } else {
      flatLessonsWithMetadata[i].unlocked = flatLessonsWithMetadata[i - 1].completed;
    }
  }

  // Map flat lessons back to their units
  const mappedLessonsByUnitId = new Map<string, LessonWithPathInfo[]>();
  flatLessonsWithMetadata.forEach((item) => {
    const arr = mappedLessonsByUnitId.get(item.lesson.unit_id) || [];
    arr.push({
      id: item.lesson.id,
      title: item.lesson.title,
      sort_order: item.lesson.sort_order,
      xp_reward: item.lesson.xp_reward,
      completed: item.completed,
      unlocked: item.unlocked,
      best_accuracy: item.best_accuracy,
    });
    mappedLessonsByUnitId.set(item.lesson.unit_id, arr);
  });

  // Construct return structure
  const result: UnitWithPathInfo[] = sortedUnits.map((u) => ({
    id: u.id,
    title: u.title,
    description: u.description,
    sort_order: u.sort_order,
    lessons: mappedLessonsByUnitId.get(u.id) || [],
  }));

  return result;
}

/**
 * Fetches the questions and answer options for a given lesson, ensuring the lesson is unlocked,
 * and generating secure signed URLs for any audio assets.
 */
export async function getLesson(lessonId: string): Promise<LessonPayload> {
  const supabase = await createServerClient();

  // Get current authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Unauthorized: User session not found.");
  }

  // 1. Fetch the target lesson
  const { data: lesson, error: lessonError } = await supabase
    .from("lessons")
    .select("*")
    .eq("id", lessonId)
    .eq("is_published", true)
    .single();

  if (lessonError || !lesson) {
    throw new Error("Lesson not found or is not published.");
  }

  // 2. Fetch parent unit to get course_id for unlock verification
  const { data: unit, error: unitError } = await supabase
    .from("units")
    .select("course_id")
    .eq("id", lesson.unit_id)
    .single();

  if (unitError || !unit) {
    throw new Error("Parent unit of the lesson not found.");
  }

  // 3. Verify lesson is unlocked for this user
  const coursePath = await getCoursePath(unit.course_id);
  let isUnlocked = false;

  for (const u of coursePath) {
    const matchedLesson = u.lessons.find((l) => l.id === lessonId);
    if (matchedLesson) {
      isUnlocked = matchedLesson.unlocked;
      break;
    }
  }

  if (!isUnlocked) {
    throw new Error("Access Denied: This lesson is locked.");
  }

  // 4. Fetch questions associated with this lesson
  const { data: questions, error: questionsError } = await supabase
    .from("questions")
    .select(
      `
      id,
      type,
      prompt,
      correct_answer,
      sort_order,
      validation_status,
      ai_confidence,
      audio_id
    `,
    )
    .eq("lesson_id", lessonId)
    .order("sort_order", { ascending: true });

  if (questionsError) {
    throw new Error(`Failed to fetch questions: ${questionsError.message}`);
  }

  if (!questions || questions.length === 0) {
    return {
      lesson,
      questions: [],
    };
  }

  const questionIds = questions.map((q) => q.id);

  // 5. Fetch answer options for these questions
  const { data: options, error: optionsError } = await supabase
    .from("answer_options")
    .select("id, question_id, label, is_correct, sort_order, vocab_id")
    .in("question_id", questionIds)
    .order("sort_order", { ascending: true });

  if (optionsError) {
    throw new Error(`Failed to fetch answer options: ${optionsError.message}`);
  }

  const optionsByQuestionId = new Map<string, typeof options>();
  if (options) {
    options.forEach((o) => {
      const arr = optionsByQuestionId.get(o.question_id) || [];
      arr.push(o);
      optionsByQuestionId.set(o.question_id, arr);
    });
  }

  // 6. Resolve audio assets if they exist and generate signed URLs (from private storage)
  const audioIds = questions.map((q) => q.audio_id).filter(Boolean) as string[];
  const audioMap = new Map<string, { storage_path: string; validation_status: ValidationStatus }>();

  if (audioIds.length > 0) {
    const { data: audioAssets, error: audioError } = await supabase
      .from("audio_assets")
      .select("id, storage_path, validation_status")
      .in("id", audioIds);

    if (audioError) {
      console.error(`⚠️ Failed to fetch audio assets: ${audioError.message}`);
    } else if (audioAssets) {
      audioAssets.forEach((asset) => {
        audioMap.set(asset.id, {
          storage_path: asset.storage_path,
          validation_status: asset.validation_status as ValidationStatus,
        });
      });
    }
  }

  // Assemble question payload and generate signed URLs concurrently
  const questionsWithPayload: QuestionWithPayload[] = await Promise.all(
    questions.map(async (q) => {
      const qOptions = optionsByQuestionId.get(q.id) || [];
      let audioUrl: string | null = null;
      let audioValidationStatus: ValidationStatus | null = null;

      if (q.audio_id) {
        const audioAsset = audioMap.get(q.audio_id);
        if (audioAsset) {
          audioValidationStatus = audioAsset.validation_status;
          try {
            // Generate signed URL with expiration time (TTL) from env
            const { data, error: signedError } = await supabase.storage
              .from(env.SUPABASE_AUDIO_BUCKET)
              .createSignedUrl(audioAsset.storage_path, env.SIGNED_URL_TTL_SECONDS);

            if (signedError) {
              console.error(
                `⚠️ Failed to generate signed URL for path "${audioAsset.storage_path}": ${signedError.message}`,
              );
            } else if (data) {
              audioUrl = data.signedUrl;
            }
          } catch (err) {
            console.error(
              `⚠️ Exception while generating signed URL for audio asset ${q.audio_id}:`,
              err,
            );
          }
        }
      }

      return {
        id: q.id,
        type: q.type as QuestionType,
        prompt: q.prompt,
        correct_answer: q.correct_answer,
        sort_order: q.sort_order,
        validation_status: q.validation_status as ValidationStatus,
        ai_confidence: q.ai_confidence ? Number(q.ai_confidence) : null,
        audio_url: audioUrl,
        audio_validation_status: audioValidationStatus,
        answer_options: qOptions.map((opt) => ({
          id: opt.id,
          label: opt.label,
          is_correct: opt.is_correct,
          sort_order: opt.sort_order,
          vocab_id: opt.vocab_id,
        })),
      };
    }),
  );

  return {
    lesson,
    questions: questionsWithPayload,
  };
}

// Zod schemas for input validation
const submitAnswerSchema = z.object({
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid().optional(),
  answerText: z.string().max(500).optional(),
  responseMs: z.number().int().nonnegative(),
});

const completeLessonSchema = z.object({
  lessonId: z.string().uuid(),
  accuracy: z.number().min(0).max(1),
});

export interface SubmitAnswerResult {
  isCorrect: boolean;
  heartsLeft: number;
  xpGained: number;
  correctAnswer?: string;
}

export interface CompleteLessonResult {
  xpGained: number;
  newStreak: number;
  unlockedAchievements: {
    code: string;
    title: string;
    description: string | null;
  }[];
}

/**
 * Validates and processes a question answer submission, updating user hearts, XP, SRS,
 * attempts, and vocabulary statistics server-authoritatively.
 */
export async function submitAnswer(
  payload: z.infer<typeof submitAnswerSchema>,
): Promise<SubmitAnswerResult> {
  // Validate request inputs using Zod
  const parsed = submitAnswerSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error("Invalid request arguments.");
  }
  const { questionId, selectedOptionId, answerText } = parsed.data;

  // Verify authenticated session
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Unauthorized: User session not found.");
  }

  // Refill hearts lazily and check if the user has enough health
  const { data: heartsRows, error: heartsError } = await supabase.rpc("get_hearts", {
    p_user_id: user.id,
    p_heart_refill_minutes: env.HEART_REFILL_MINUTES,
  });

  if (heartsError || !heartsRows || heartsRows.length === 0) {
    throw new Error("Failed to retrieve or refill hearts.");
  }

  const userHearts = heartsRows[0];
  const currentHearts = userHearts.current_hearts;

  if (currentHearts <= 0) {
    throw new Error("No hearts left. Refill required to continue.");
  }

  // Fetch targeted question and options
  const { data: question, error: questionError } = await supabase
    .from("questions")
    .select(
      `
      id,
      type,
      vocab_id,
      correct_answer,
      lesson_id,
      answer_options (
        id,
        label,
        is_correct
      )
    `,
    )
    .eq("id", questionId)
    .single();

  if (questionError || !question) {
    throw new Error("Question not found.");
  }

  // Evaluate correct answer
  let isCorrect = false;
  let correctAnswerLabel = "";

  if (question.type === "multiple_choice" || question.type === "listen_choose") {
    if (!selectedOptionId) {
      throw new Error("selectedOptionId is required for choice-based questions.");
    }
    const selectedOption = question.answer_options.find((opt) => opt.id === selectedOptionId);
    isCorrect = selectedOption ? selectedOption.is_correct : false;

    const correctOption = question.answer_options.find((opt) => opt.is_correct);
    correctAnswerLabel = correctOption ? correctOption.label : "";
  } else {
    if (!answerText) {
      throw new Error("answerText is required for text-based questions.");
    }
    const normUserAnswer = answerText.trim().toLowerCase();
    const normCorrectAnswer = (question.correct_answer || "").trim().toLowerCase();
    isCorrect = normUserAnswer === normCorrectAnswer;
    correctAnswerLabel = question.correct_answer || "";
  }

  // Initialize service client for privileged mutations
  const serviceClient = createServiceClient();

  let finalHearts = currentHearts;
  let xpGained = 0;

  if (isCorrect) {
    xpGained = 2;
    // Award XP
    const { error: xpError } = await supabase.rpc("award_xp", {
      p_user_id: user.id,
      p_amount: xpGained,
      p_reason: "correct_answer",
      p_lesson_id: question.lesson_id,
    });
    if (xpError) {
      console.error("⚠️ Failed to award XP:", xpError.message);
    }

    // Update SRS schedule (p_is_correct: true)
    if (question.vocab_id) {
      const { error: srsError } = await supabase.rpc("update_srs", {
        p_user_id: user.id,
        p_vocab_id: question.vocab_id,
        p_is_correct: true,
      });
      if (srsError) {
        console.error("⚠️ Failed to update SRS:", srsError.message);
      }
    }
  } else {
    finalHearts = currentHearts - 1;
    const maxHearts = userHearts.max_hearts ?? 5;
    const isMaxHeartsBefore = currentHearts === maxHearts;

    const updateHeartsPayload: {
      current_hearts: number;
      updated_at: string;
      last_refill_at?: string;
    } = {
      current_hearts: finalHearts,
      updated_at: new Date().toISOString(),
    };

    if (isMaxHeartsBefore) {
      updateHeartsPayload.last_refill_at = new Date().toISOString();
    }

    // Deplete heart directly
    const { error: updateHeartsError } = await serviceClient
      .from("hearts")
      .update(updateHeartsPayload)
      .eq("user_id", user.id);

    if (updateHeartsError) {
      console.error("⚠️ Failed to deplete heart:", updateHeartsError.message);
    }

    // Update SRS schedule (p_is_correct: false)
    if (question.vocab_id) {
      const { error: srsError } = await supabase.rpc("update_srs", {
        p_user_id: user.id,
        p_vocab_id: question.vocab_id,
        p_is_correct: false,
      });
      if (srsError) {
        console.error("⚠️ Failed to update SRS:", srsError.message);
      }
    }
  }

  // Insert user question attempt record
  const { error: attemptError } = await serviceClient.from("user_question_attempts").insert({
    user_id: user.id,
    question_id: question.id,
    is_correct: isCorrect,
  });
  if (attemptError) {
    console.error("⚠️ Failed to insert question attempt:", attemptError.message);
  }

  // Increment vocabulary usage count
  if (question.vocab_id) {
    const { data: vocabRecord } = await serviceClient
      .from("vocabulary")
      .select("usage_count")
      .eq("id", question.vocab_id)
      .single();

    if (vocabRecord) {
      await serviceClient
        .from("vocabulary")
        .update({ usage_count: vocabRecord.usage_count + 1 })
        .eq("id", question.vocab_id);
    }
  }

  return {
    isCorrect,
    heartsLeft: finalHearts,
    xpGained,
    correctAnswer: correctAnswerLabel,
  };
}

/**
 * Validates and records lesson completion, awarding XP, updating user streaks,
 * checking timezone alignments, and unlocking earned achievements.
 */
export async function completeLesson(
  payload: z.infer<typeof completeLessonSchema>,
): Promise<CompleteLessonResult> {
  const parsed = completeLessonSchema.safeParse(payload);
  if (!parsed.success) {
    throw new Error("Invalid request arguments.");
  }
  const { lessonId, accuracy } = parsed.data;

  // Retrieve authenticated user
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Unauthorized: User session not found.");
  }

  // Verify target lesson exists
  const { data: lesson, error: lessonError } = await supabase
    .from("lessons")
    .select("id, title, xp_reward")
    .eq("id", lessonId)
    .single();

  if (lessonError || !lesson) {
    throw new Error("Lesson not found.");
  }

  // Record user lesson progress
  const serviceClient = createServiceClient();
  const { data: existingProgress } = await supabase
    .from("user_lesson_progress")
    .select("id, status, best_accuracy")
    .eq("user_id", user.id)
    .eq("lesson_id", lessonId)
    .maybeSingle();

  let isFirstCompletion = false;
  if (!existingProgress) {
    isFirstCompletion = true;
    const { error: insertError } = await serviceClient.from("user_lesson_progress").insert({
      user_id: user.id,
      lesson_id: lessonId,
      status: "completed",
      best_accuracy: accuracy,
      completed_at: new Date().toISOString(),
    });
    if (insertError) {
      console.error("⚠️ Failed to insert lesson progress:", insertError.message);
    }
  } else {
    isFirstCompletion = existingProgress.status !== "completed";
    const bestAccuracy = existingProgress.best_accuracy
      ? Math.max(Number(existingProgress.best_accuracy), accuracy)
      : accuracy;

    const { error: updateError } = await serviceClient
      .from("user_lesson_progress")
      .update({
        status: "completed",
        best_accuracy: bestAccuracy,
        completed_at: new Date().toISOString(),
      })
      .eq("id", existingProgress.id);
    if (updateError) {
      console.error("⚠️ Failed to update lesson progress:", updateError.message);
    }
  }

  let totalXpAwarded = 0;

  // 1. Award base lesson XP reward
  const lessonXpReward = lesson.xp_reward ?? 10;
  totalXpAwarded += lessonXpReward;

  const { error: lessonXpError } = await supabase.rpc("award_xp", {
    p_user_id: user.id,
    p_amount: lessonXpReward,
    p_reason: "lesson_complete",
    p_lesson_id: lessonId,
  });
  if (lessonXpError) {
    console.error("⚠️ Failed to award lesson XP:", lessonXpError.message);
  }

  // Fetch current streak record to retrieve timezone and check daily activity
  const { data: currentStreak } = await supabase
    .from("streaks")
    .select("last_active_date, timezone, current_streak")
    .eq("user_id", user.id)
    .maybeSingle();

  const userTimezone = currentStreak?.timezone || "Asia/Makassar";
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: userTimezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const todayStr = formatter.format(new Date());

  // Determine if this is the first activity of the day
  let isFirstActivityToday = false;
  if (!currentStreak || currentStreak.last_active_date !== todayStr) {
    isFirstActivityToday = true;
  }

  // 2. Award streak bonus (+5 XP) if active for the first time today
  if (isFirstActivityToday) {
    totalXpAwarded += 5;
    const { error: streakXpError } = await supabase.rpc("award_xp", {
      p_user_id: user.id,
      p_amount: 5,
      p_reason: "streak_bonus",
      p_lesson_id: lessonId,
    });
    if (streakXpError) {
      console.error("⚠️ Failed to award streak bonus XP:", streakXpError.message);
    }
  }

  // 3. Update user streak
  const { data: updatedStreakRecord, error: touchStreakError } = await supabase.rpc(
    "touch_streak",
    {
      p_user_id: user.id,
    },
  );

  if (touchStreakError) {
    console.error("⚠️ Failed to touch streak:", touchStreakError.message);
  }

  const finalStreakCount =
    updatedStreakRecord?.current_streak ?? currentStreak?.current_streak ?? 0;

  // 4. Retrieve completed lessons count to check achievements
  const { count: completedCount } = await supabase
    .from("user_lesson_progress")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "completed");

  const resolvedCompletedCount = completedCount ?? (isFirstCompletion ? 1 : 0);

  // 5. Evaluate and unlock earned achievements
  const { data: allAchievements } = await supabase
    .from("achievements")
    .select("id, code, title, description, threshold");

  const { data: userAchievements } = await supabase
    .from("user_achievements")
    .select("achievement_id")
    .eq("user_id", user.id);

  const earnedAchievementIds = new Set(userAchievements?.map((ua) => ua.achievement_id) || []);
  const newlyUnlockedAchievements: { code: string; title: string; description: string | null }[] =
    [];

  if (allAchievements) {
    for (const achievement of allAchievements) {
      if (earnedAchievementIds.has(achievement.id)) {
        continue;
      }

      let isEligible = false;
      if (
        achievement.code === "first_lesson" &&
        isFirstCompletion &&
        resolvedCompletedCount === 1
      ) {
        isEligible = true;
      } else if (achievement.code === "streak_7" && finalStreakCount >= 7) {
        isEligible = true;
      } else if (achievement.code === "streak_30" && finalStreakCount >= 30) {
        isEligible = true;
      }

      if (isEligible) {
        const { error: unlockError } = await serviceClient.from("user_achievements").insert({
          user_id: user.id,
          achievement_id: achievement.id,
        });

        if (!unlockError) {
          newlyUnlockedAchievements.push({
            code: achievement.code,
            title: achievement.title,
            description: achievement.description,
          });
        } else {
          console.error(
            `⚠️ Failed to unlock achievement "${achievement.code}":`,
            unlockError.message,
          );
        }
      }
    }
  }

  return {
    xpGained: totalXpAwarded,
    newStreak: finalStreakCount,
    unlockedAchievements: newlyUnlockedAchievements,
  };
}

export interface RefreshedHeartsResult {
  currentHearts: number;
  maxHearts: number;
  secondsUntilNextRefill: number;
}

/**
 * Sync and retrieve refreshed hearts data for the currently authenticated user.
 * This calls the PostgreSQL function `get_hearts` to refill hearts lazily
 * if enough time has passed.
 */
export async function syncHearts(): Promise<RefreshedHeartsResult> {
  const supabase = await createServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Unauthorized: User session not found.");
  }

  const { data: heartsRows, error: heartsError } = await supabase.rpc("get_hearts", {
    p_user_id: user.id,
    p_heart_refill_minutes: env.HEART_REFILL_MINUTES,
  });

  if (heartsError || !heartsRows || heartsRows.length === 0) {
    throw new Error(`Failed to sync hearts: ${heartsError?.message || "Unknown error"}`);
  }

  const refreshed = heartsRows[0];

  return {
    currentHearts: refreshed.current_hearts,
    maxHearts: refreshed.max_hearts,
    secondsUntilNextRefill: refreshed.seconds_until_next_refill ?? 0,
  };
}

// Input Zod schema for flagging content
const flagContentSchema = z
  .object({
    vocabId: z.string().uuid().optional(),
    questionId: z.string().uuid().optional(),
    reason: z
      .string()
      .min(3, "Alasan minimal 3 karakter.")
      .max(1000, "Alasan maksimal 1000 karakter."),
  })
  .refine((data) => data.vocabId || data.questionId, {
    message: "Salah satu dari vocabId atau questionId harus disediakan.",
    path: ["vocabId"],
  });

export type FlagContentPayload = z.infer<typeof flagContentSchema>;

/**
 * Submits a report (flag) for a vocabulary or question content.
 * Marks the target content as 'flagged' in the database.
 * If vocabulary is flagged, increments the flag_count.
 * Includes rate-limiting of maximum 3 reports per minute per user.
 */
export async function flagContent(
  payload: FlagContentPayload,
): Promise<{ success: boolean; message: string }> {
  // Validate request inputs using Zod
  const parsed = flagContentSchema.safeParse(payload);
  if (!parsed.success) {
    const errorMsg = parsed.error.issues[0]?.message || "Input tidak valid.";
    throw new Error(errorMsg);
  }
  const { vocabId, questionId, reason } = parsed.data;

  // Verify authenticated session
  const supabase = await createServerClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    throw new Error("Unauthorized: Sesi pengguna tidak ditemukan.");
  }

  // Rate-limiting: Max 3 flags per minute per user
  const oneMinuteAgo = new Date(Date.now() - 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("content_flags")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .gt("created_at", oneMinuteAgo);

  if (countError) {
    console.error("⚠️ Gagal mengecek rate-limit:", countError.message);
  }

  if (count !== null && count >= 3) {
    throw new Error("Terlalu banyak mengirim laporan. Silakan tunggu 1 menit.");
  }

  // Insert the content flag using user's client (complying with RLS)
  const { error: insertError } = await supabase.from("content_flags").insert({
    user_id: user.id,
    vocab_id: vocabId || null,
    question_id: questionId || null,
    reason,
    status: "open",
  });

  if (insertError) {
    console.error("⚠️ Gagal menyisipkan content flag:", insertError.message);
    throw new Error("Gagal menyimpan laporan.");
  }

  // Privileged mutations to update vocabulary/question validation status using serviceClient
  const serviceClient = createServiceClient();

  if (vocabId) {
    // Update vocabulary status and increment flag_count
    const { data: currentVocab, error: fetchError } = await serviceClient
      .from("vocabulary")
      .select("flag_count")
      .eq("id", vocabId)
      .single();

    if (fetchError || !currentVocab) {
      console.error("⚠️ Kosakata tidak ditemukan saat flagging:", fetchError?.message);
    } else {
      const { error: updateError } = await serviceClient
        .from("vocabulary")
        .update({
          validation_status: "flagged",
          flag_count: (currentVocab.flag_count || 0) + 1,
          updated_at: new Date().toISOString(),
        })
        .eq("id", vocabId);

      if (updateError) {
        console.error("⚠️ Gagal memperbarui status kosakata:", updateError.message);
      }
    }
  }

  if (questionId) {
    // Update question status to flagged
    const { error: updateError } = await serviceClient
      .from("questions")
      .update({
        validation_status: "flagged",
      })
      .eq("id", questionId);

    if (updateError) {
      console.error("⚠️ Gagal memperbarui status soal:", updateError.message);
    }
  }

  return { success: true, message: "Laporan berhasil terkirim." };
}
