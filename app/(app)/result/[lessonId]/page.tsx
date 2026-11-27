import React from "react";
import { redirect, unstable_rethrow } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { ResultClient } from "./ResultClient";

interface PageProps {
  params: Promise<{ lessonId: string }>;
}

export default async function ResultPage({ params }: PageProps) {
  const { lessonId } = await params;

  try {
    // 1. Initialize Supabase and check authenticated session
    const supabase = await createServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      redirect("/login");
    }

    // 2. Fetch the target lesson
    const { data: lesson, error: lessonError } = await supabase
      .from("lessons")
      .select("id, title, xp_reward")
      .eq("id", lessonId)
      .eq("is_published", true)
      .single();

    if (lessonError || !lesson) {
      // Invalid lesson, redirect back home
      redirect("/home");
    }

    // 3. Fetch completion progress (Authoritative verification from Server DB)
    const { data: progress, error: progressError } = await supabase
      .from("user_lesson_progress")
      .select("status, best_accuracy")
      .eq("user_id", user.id)
      .eq("lesson_id", lessonId)
      .maybeSingle();

    // If no progress record exists or lesson status is not completed,
    // they are accessing this screen illegally -> redirect to level path
    if (progressError || !progress || progress.status !== "completed") {
      redirect("/home");
    }

    // 4. Fetch total questions in this lesson for fallback correct count calculation
    const { count: totalQuestions } = await supabase
      .from("questions")
      .select("id", { count: "exact", head: true })
      .eq("lesson_id", lessonId);

    // 5. Fetch current streak count
    const { data: streak } = await supabase
      .from("streaks")
      .select("current_streak")
      .eq("user_id", user.id)
      .maybeSingle();

    const resolvedAccuracy = progress.best_accuracy ? Number(progress.best_accuracy) : 1;
    const resolvedTotalQuestions = totalQuestions ?? 5;
    const resolvedCorrectCount = Math.round(resolvedAccuracy * resolvedTotalQuestions);
    const baseReward = lesson.xp_reward ?? 10;

    // Assemble robust zero-defect fallback payload
    const fallbackData = {
      accuracy: resolvedAccuracy,
      correctCount: resolvedCorrectCount,
      totalQuestions: resolvedTotalQuestions,
      xpGained: baseReward, // base XP reward as safe fallback
      streakCount: streak?.current_streak ?? 0,
    };

    return <ResultClient lessonTitle={lesson.title} fallbackData={fallbackData} />;
  } catch (err) {
    // Let Next.js control-flow errors (redirect/notFound) propagate instead of logging them.
    unstable_rethrow(err);
    console.error("❌ ResultPage Server Side Processing Exception:", err);
    redirect("/home");
  }
}
