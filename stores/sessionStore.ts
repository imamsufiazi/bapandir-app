import { create } from "zustand";
import type { QuestionWithPayload, SubmitAnswerResult, CompleteLessonResult } from "@/lib/actions/lesson";

// ─── Per-question answer status ───────────────────────────────────────────────

export type AnswerStatus = "unanswered" | "correct" | "wrong" | "pending";

export interface QuestionState {
  questionId: string;
  /** ID of the answer option chosen by the user (for choice-based questions). */
  selectedOptionId: string | null;
  /** Raw text entered (for fill-in questions). */
  answerText: string | null;
  status: AnswerStatus;
  /** Correct answer label returned from server after submission. */
  correctAnswerLabel: string | null;
  /** XP awarded for this answer — from server response. */
  xpGained: number;
  /** Milliseconds from question display to answer submission. */
  responseMs: number;
}

// ─── Session-level summary ─────────────────────────────────────────────────────

export interface SessionSummary {
  totalQuestions: number;
  correctCount: number;
  /** Accuracy as a 0–1 fraction. */
  accuracy: number;
  totalXpGained: number;
  /** Result from completeLesson Server Action. */
  completionResult: CompleteLessonResult | null;
}

// ─── Session status ────────────────────────────────────────────────────────────

export type SessionStatus =
  | "idle"        // No active session
  | "active"      // Session in progress
  | "out_of_hearts" // Paused: no hearts — show refill prompt
  | "completing"  // completeLesson call in-flight
  | "completed"   // Session fully done, summary available
  | "error";      // Unrecoverable error

// ─── Store interface ───────────────────────────────────────────────────────────

export interface SessionState {
  // ── Session metadata ─────────────────────────────────────────────────────
  lessonId: string | null;
  status: SessionStatus;
  error: string | null;

  // ── Question list & navigation ───────────────────────────────────────────
  questions: QuestionWithPayload[];
  /** Index of the question currently being displayed (0-based). */
  activeIndex: number;

  // ── Per-question state ───────────────────────────────────────────────────
  questionStates: Record<string, QuestionState>;

  // ── Hearts (snapshot at session start; updated after each wrong answer) ──
  heartsAtSessionStart: number;
  heartsRemaining: number;

  // ── Running stats ────────────────────────────────────────────────────────
  /** Number of correct answers so far in this session. */
  correctCount: number;
  /** Total XP accumulated in this session (optimistic + reconciled). */
  sessionXp: number;

  // ── Pending server call ──────────────────────────────────────────────────
  /** True while submitAnswer or completeLesson is in-flight. */
  isSubmitting: boolean;

  // ── Final summary (populated after completeLesson succeeds) ─────────────
  summary: SessionSummary | null;

  // ─── Actions ──────────────────────────────────────────────────────────────

  /**
   * Initialise a new session. Call this before rendering the lesson screen.
   * Resets all transient state and loads the question list.
   */
  initSession: (lessonId: string, questions: QuestionWithPayload[], currentHearts: number) => void;

  /**
   * Record the user's selection for the active question.
   * This is called optimistically, before the server round-trip.
   */
  selectOption: (questionId: string, optionId: string) => void;

  /**
   * Record a free-text answer for the active question.
   */
  setAnswerText: (questionId: string, text: string) => void;

  /**
   * Called after submitAnswer Server Action resolves successfully.
   * Reconciles optimistic state with authoritative server result.
   */
  reconcileAnswer: (questionId: string, result: SubmitAnswerResult, responseMs: number) => void;

  /**
   * Mark the active question as pending (while submitAnswer is in-flight).
   */
  setQuestionPending: (questionId: string) => void;

  /**
   * Advance to the next question. Call after the feedback modal is dismissed.
   */
  advanceQuestion: () => void;

  /**
   * Mark session as out_of_hearts — user needs to wait for refill.
   */
  setOutOfHearts: () => void;

  /**
   * Called after completeLesson Server Action resolves.
   * Marks the session as completed and stores the final summary.
   */
  reconcileCompletion: (result: CompleteLessonResult) => void;

  /**
   * Mark session as error state with a message.
   */
  setError: (message: string) => void;

  /**
   * Set isSubmitting flag (true = call in-flight, false = done).
   */
  setSubmitting: (submitting: boolean) => void;

  /**
   * Reset store to idle state. Call on unmount of the lesson screen
   * or when the user explicitly exits the session.
   */
  resetSession: () => void;

  // ─── Derived helpers (not selectors — computed inline) ───────────────────

  /** Returns the question object for the current active index, or null if done. */
  getActiveQuestion: () => QuestionWithPayload | null;

  /** Returns the QuestionState for a given question ID. */
  getQuestionState: (questionId: string) => QuestionState | undefined;

  /** Returns true if all questions have been answered (status !== "unanswered"). */
  isSessionComplete: () => boolean;

  /** Running accuracy (0–1). Returns 0 if no questions answered yet. */
  getRunningAccuracy: () => number;
}

// ─── Default per-question state factory ───────────────────────────────────────

function makeDefaultQuestionState(questionId: string): QuestionState {
  return {
    questionId,
    selectedOptionId: null,
    answerText: null,
    status: "unanswered",
    correctAnswerLabel: null,
    xpGained: 0,
    responseMs: 0,
  };
}

// ─── Initial store state ───────────────────────────────────────────────────────

const INITIAL_STATE = {
  lessonId: null,
  status: "idle" as SessionStatus,
  error: null,
  questions: [],
  activeIndex: 0,
  questionStates: {},
  heartsAtSessionStart: 0,
  heartsRemaining: 0,
  correctCount: 0,
  sessionXp: 0,
  isSubmitting: false,
  summary: null,
};

// ─── Store implementation ──────────────────────────────────────────────────────

export const useSessionStore = create<SessionState>((set, get) => ({
  ...INITIAL_STATE,

  // ── initSession ────────────────────────────────────────────────────────────
  initSession: (lessonId, questions, currentHearts) => {
    const initialQuestionStates: Record<string, QuestionState> = {};
    questions.forEach((q) => {
      initialQuestionStates[q.id] = makeDefaultQuestionState(q.id);
    });

    set({
      lessonId,
      status: "active",
      error: null,
      questions,
      activeIndex: 0,
      questionStates: initialQuestionStates,
      heartsAtSessionStart: currentHearts,
      heartsRemaining: currentHearts,
      correctCount: 0,
      sessionXp: 0,
      isSubmitting: false,
      summary: null,
    });
  },

  // ── selectOption ───────────────────────────────────────────────────────────
  selectOption: (questionId, optionId) =>
    set((state) => {
      const existing = state.questionStates[questionId];
      // Only allow selection when the question is unanswered
      if (!existing || existing.status !== "unanswered") return {};
      return {
        questionStates: {
          ...state.questionStates,
          [questionId]: {
            ...existing,
            selectedOptionId: optionId,
            answerText: null,
          },
        },
      };
    }),

  // ── setAnswerText ──────────────────────────────────────────────────────────
  setAnswerText: (questionId, text) =>
    set((state) => {
      const existing = state.questionStates[questionId];
      if (!existing || existing.status !== "unanswered") return {};
      return {
        questionStates: {
          ...state.questionStates,
          [questionId]: {
            ...existing,
            answerText: text,
            selectedOptionId: null,
          },
        },
      };
    }),

  // ── setQuestionPending ─────────────────────────────────────────────────────
  setQuestionPending: (questionId) =>
    set((state) => {
      const existing = state.questionStates[questionId];
      if (!existing) return {};
      return {
        questionStates: {
          ...state.questionStates,
          [questionId]: { ...existing, status: "pending" },
        },
        isSubmitting: true,
      };
    }),

  // ── reconcileAnswer ────────────────────────────────────────────────────────
  // Server response is the source of truth. We update:
  //   - question status: correct | wrong
  //   - correctAnswerLabel (shown in feedback modal)
  //   - heartsRemaining (authoritative from server)
  //   - correctCount & sessionXp (accumulated)
  reconcileAnswer: (questionId, result, responseMs) =>
    set((state) => {
      const existing = state.questionStates[questionId];
      if (!existing) return {};

      const newStatus: AnswerStatus = result.isCorrect ? "correct" : "wrong";
      const newCorrectCount = result.isCorrect
        ? state.correctCount + 1
        : state.correctCount;

      return {
        questionStates: {
          ...state.questionStates,
          [questionId]: {
            ...existing,
            status: newStatus,
            correctAnswerLabel: result.correctAnswer ?? null,
            xpGained: result.xpGained,
            responseMs,
          },
        },
        heartsRemaining: result.heartsLeft,
        correctCount: newCorrectCount,
        sessionXp: state.sessionXp + result.xpGained,
        isSubmitting: false,
        // If hearts just hit 0, transition session status accordingly
        status: result.heartsLeft <= 0 ? "out_of_hearts" : state.status,
      };
    }),

  // ── advanceQuestion ────────────────────────────────────────────────────────
  advanceQuestion: () =>
    set((state) => {
      const nextIndex = state.activeIndex + 1;
      // Clamp to length — the UI decides when to call completeLesson
      return { activeIndex: Math.min(nextIndex, state.questions.length) };
    }),

  // ── setOutOfHearts ─────────────────────────────────────────────────────────
  setOutOfHearts: () => set({ status: "out_of_hearts" }),

  // ── reconcileCompletion ────────────────────────────────────────────────────
  // Called after completeLesson resolves. Build the summary and mark done.
  reconcileCompletion: (result) =>
    set((state) => {
      const answeredCount = Object.values(state.questionStates).filter(
        (qs) => qs.status === "correct" || qs.status === "wrong"
      ).length;

      const accuracy =
        answeredCount > 0 ? state.correctCount / answeredCount : 0;

      const summary: SessionSummary = {
        totalQuestions: state.questions.length,
        correctCount: state.correctCount,
        accuracy,
        totalXpGained: result.xpGained,
        completionResult: result,
      };

      return {
        status: "completed",
        summary,
        isSubmitting: false,
      };
    }),

  // ── setError ───────────────────────────────────────────────────────────────
  setError: (message) =>
    set({ status: "error", error: message, isSubmitting: false }),

  // ── setSubmitting ──────────────────────────────────────────────────────────
  setSubmitting: (submitting) => set({ isSubmitting: submitting }),

  // ── resetSession ──────────────────────────────────────────────────────────
  resetSession: () => set({ ...INITIAL_STATE }),

  // ── getActiveQuestion ──────────────────────────────────────────────────────
  getActiveQuestion: () => {
    const { questions, activeIndex } = get();
    return questions[activeIndex] ?? null;
  },

  // ── getQuestionState ───────────────────────────────────────────────────────
  getQuestionState: (questionId) => {
    return get().questionStates[questionId];
  },

  // ── isSessionComplete ──────────────────────────────────────────────────────
  isSessionComplete: () => {
    const { questions, questionStates } = get();
    if (questions.length === 0) return false;
    return questions.every(
      (q) =>
        questionStates[q.id]?.status === "correct" ||
        questionStates[q.id]?.status === "wrong"
    );
  },

  // ── getRunningAccuracy ─────────────────────────────────────────────────────
  getRunningAccuracy: () => {
    const { questions, questionStates, correctCount } = get();
    const answeredCount = questions.filter(
      (q) =>
        questionStates[q.id]?.status === "correct" ||
        questionStates[q.id]?.status === "wrong"
    ).length;
    return answeredCount > 0 ? correctCount / answeredCount : 0;
  },
}));
