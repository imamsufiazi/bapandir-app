import { createServerClient } from "@/lib/supabase/server";
import { Question, AnswerOption, QuestionAiInput, ValidationStatus, ContentSource } from "@/types";

/**
 * Fetch all questions.
 */
export async function getQuestions() {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("questions")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data as Question[];
}

/**
 * Fetch questions for a specific lesson, including their answer options.
 */
export async function getQuestionsByLessonId(lessonId: string) {
  const supabase = await createServerClient();
  const { data, error } = await supabase
    .from("questions")
    .select(
      `
      *,
      answer_options (*)
    `,
    )
    .eq("lesson_id", lessonId)
    .order("sort_order", { ascending: true });

  if (error) throw error;
  return data as (Question & { answer_options: AnswerOption[] })[];
}

/**
 * Create a new question and its associated answer options.
 */
export async function createQuestion(
  lessonId: string,
  vocabId: string | null,
  question: QuestionAiInput & {
    source?: ContentSource;
    validation_status?: ValidationStatus;
    audio_id?: string | null;
  },
) {
  const supabase = await createServerClient();

  // 1. Insert Question record
  const { data: newQuestion, error: questionError } = await supabase
    .from("questions")
    .insert({
      lesson_id: lessonId,
      vocab_id: vocabId,
      type: question.type,
      prompt: question.prompt,
      correct_answer: question.correct_answer,
      source: question.source ?? "ai_generated",
      validation_status: question.validation_status ?? "ai_generated",
      ai_confidence: question.ai_confidence,
      audio_id: question.audio_id ?? null,
    })
    .select()
    .single();

  if (questionError) throw questionError;

  // 2. Insert Answer Options associated with the new question
  const optionsToInsert = question.answer_options.map((opt, index) => ({
    question_id: newQuestion.id,
    label: opt.label,
    is_correct: opt.is_correct,
    sort_order: index + 1,
    vocab_id: vocabId, // Optional link to the main vocabulary
  }));

  const { data: newOptions, error: optionsError } = await supabase
    .from("answer_options")
    .insert(optionsToInsert)
    .select();

  if (optionsError) {
    // If inserting options fails, we attempt cleanup of the question to prevent orphans
    await supabase.from("questions").delete().eq("id", newQuestion.id);
    throw optionsError;
  }

  return {
    ...newQuestion,
    answer_options: newOptions as AnswerOption[],
  };
}

/**
 * Flag a question for review.
 */
export async function flagQuestion(id: string, reason: string, userId?: string) {
  const supabase = await createServerClient();

  // Insert flag report
  const { error: flagError } = await supabase.from("content_flags").insert({
    question_id: id,
    user_id: userId ?? null,
    reason,
    status: "open",
  });

  if (flagError) throw flagError;

  // Update question status to flagged
  const { data, error: updateError } = await supabase
    .from("questions")
    .update({
      validation_status: "flagged",
    })
    .eq("id", id)
    .select()
    .single();

  if (updateError) throw updateError;
  return data as Question;
}
