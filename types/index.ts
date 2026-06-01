import { Database } from "./database.types";

export type ValidationStatus = Database["public"]["Enums"]["validation_status"];
export type DialectLabel = Database["public"]["Enums"]["dialect_label"];
export type QuestionType = Database["public"]["Enums"]["question_type"];
export type ContentSource = Database["public"]["Enums"]["content_source"];
export type FlagStatus = Database["public"]["Enums"]["flag_status"];
export type AchievementKind = Database["public"]["Enums"]["achievement_kind"];
export type AudioSource = Database["public"]["Enums"]["audio_source"];

export type Vocabulary = Database["public"]["Tables"]["vocabulary"]["Row"];
export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Course = Database["public"]["Tables"]["courses"]["Row"];
export type Unit = Database["public"]["Tables"]["units"]["Row"];
export type Lesson = Database["public"]["Tables"]["lessons"]["Row"];
export type Question = Database["public"]["Tables"]["questions"]["Row"];
export type AnswerOption = Database["public"]["Tables"]["answer_options"]["Row"];
export type UserLessonProgress = Database["public"]["Tables"]["user_lesson_progress"]["Row"];
export type UserQuestionAttempt = Database["public"]["Tables"]["user_question_attempts"]["Row"];
export type UserXp = Database["public"]["Tables"]["user_xp"]["Row"];
export type XpEvent = Database["public"]["Tables"]["xp_events"]["Row"];
export type Streak = Database["public"]["Tables"]["streaks"]["Row"];
export type Heart = Database["public"]["Tables"]["hearts"]["Row"];
export type Achievement = Database["public"]["Tables"]["achievements"]["Row"];
export type UserAchievement = Database["public"]["Tables"]["user_achievements"]["Row"];
export type UserVocabSrs = Database["public"]["Tables"]["user_vocab_srs"]["Row"];
export type ContentFlag = Database["public"]["Tables"]["content_flags"]["Row"];
export type VocabRevision = Database["public"]["Tables"]["vocab_revisions"]["Row"];

export type { Database };

export * from "./ai";
