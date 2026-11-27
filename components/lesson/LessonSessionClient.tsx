"use client";

import React, { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Heart,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Home,
  RefreshCw,
} from "lucide-react";
import { QuestionWithPayload, submitAnswer, completeLesson } from "@/lib/actions/lesson";
import { useSessionStore } from "@/stores/sessionStore";
import { QuestionRenderer } from "./QuestionRenderer";
import dynamic from "next/dynamic";
import { useMascotState } from "@/hooks/useMascotState";

const MascotPlayer = dynamic(() => import("../character/MascotPlayer"), {
  ssr: false,
});

interface LessonSessionClientProps {
  lessonId: string;
  lessonTitle: string;
  questions: QuestionWithPayload[];
  initialHearts: number;
}

export function LessonSessionClient({
  lessonId,
  lessonTitle,
  questions,
  initialHearts,
}: LessonSessionClientProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Read state and actions from sessionStore
  const {
    status,
    activeIndex,
    questionStates,
    heartsRemaining,
    isSubmitting,
    initSession,
    setQuestionPending,
    reconcileAnswer,
    advanceQuestion,
    reconcileCompletion,
    resetSession,
    getActiveQuestion,
    getRunningAccuracy,
  } = useSessionStore();

  const { state: mascotState } = useMascotState();

  // Initialize store state on mount, clean up on unmount
  useEffect(() => {
    initSession(lessonId, questions, initialHearts);
    return () => {
      resetSession();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessonId, questions, initialHearts]);

  // Dynamically remove AppLayout's pb-20 padding during focused gameplay to align bottom footer
  useEffect(() => {
    const mainWrapper = document.querySelector("body main");
    if (mainWrapper) {
      mainWrapper.classList.remove("pb-20");
      mainWrapper.classList.add("pb-0");
    }
    return () => {
      if (mainWrapper) {
        mainWrapper.classList.remove("pb-0");
        mainWrapper.classList.add("pb-20");
      }
    };
  }, []);

  // Prevent rendering if session is not yet initialized
  const activeQuestion = getActiveQuestion();
  if (status === "idle" || !activeQuestion) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-slate-500 text-sm font-medium">Menyiapkan materi belajar...</p>
      </div>
    );
  }

  const activeState = questionStates[activeQuestion.id];
  const selectedOptionId = activeState?.selectedOptionId ?? null;
  const currentStatus = activeState?.status ?? "unanswered";
  const isReviewed = currentStatus === "correct" || currentStatus === "wrong";

  // Calculate overall progress percentage
  const totalQuestions = questions.length;
  const progressPercent = Math.min((activeIndex / totalQuestions) * 100, 100);

  const handleCheckAnswer = async () => {
    if (currentStatus !== "unanswered" || isSubmitting || !selectedOptionId) return;

    setQuestionPending(activeQuestion.id);
    setErrorMessage(null);

    const startTime = Date.now();

    try {
      const response = await submitAnswer({
        questionId: activeQuestion.id,
        selectedOptionId,
        responseMs: 0, // Will update with elapsed if necessary
      });

      const elapsed = Date.now() - startTime;
      reconcileAnswer(activeQuestion.id, response, elapsed);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      console.error("❌ submitAnswer Error:", err);
      setErrorMessage(err.message || "Gagal mengirim jawaban. Silakan coba lagi.");
      useSessionStore.setState({ isSubmitting: false });
      // Reset state back to unanswered so they can click again
      if (activeState) {
        useSessionStore.setState({
          questionStates: {
            ...questionStates,
            [activeQuestion.id]: {
              ...activeState,
              status: "unanswered",
            },
          },
        });
      }
    }
  };

  const handleContinue = () => {
    if (!isReviewed) return;

    if (activeIndex + 1 >= totalQuestions) {
      // Last question completed, trigger lesson completion
      handleLessonComplete();
    } else {
      advanceQuestion();
    }
  };

  const handleLessonComplete = () => {
    startTransition(async () => {
      setErrorMessage(null);
      try {
        const accuracy = getRunningAccuracy();
        const response = await completeLesson({
          lessonId,
          accuracy,
        });

        reconcileCompletion(response);
        // Redirect user to the results screen
        router.push(`/result/${lessonId}`);
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } catch (err: any) {
        console.error("❌ completeLesson Error:", err);
        setErrorMessage(err.message || "Gagal menyelesaikan pelajaran pada server.");
      }
    });
  };

  const handleExit = () => {
    if (confirm("Apakah Anda yakin ingin keluar? Progres pelajaran ini akan hilang.")) {
      resetSession();
      router.push("/home");
    }
  };

  // ─── OUT OF HEARTS RENDER ──────────────────────────────────────────────────
  if (status === "out_of_hearts" || heartsRemaining <= 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 min-h-[80vh] text-center space-y-6 animate-in fade-in duration-300">
        <div className="w-24 h-24 bg-rose-50 dark:bg-rose-950/20 rounded-full flex items-center justify-center border border-rose-100 dark:border-rose-900/40 shadow-sm relative">
          <Heart className="w-12 h-12 text-rose-500 fill-rose-500 animate-pulse" />
          <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-xs w-6 h-6 rounded-full flex items-center justify-center border-2 border-white dark:border-slate-950">
            0
          </span>
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Kehabisan Nyawa!
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm max-w-sm leading-relaxed">
            Jangan khawatir, kegagalan adalah bagian dari belajar. Nyawa Anda akan terisi kembali
            secara otomatis seiring waktu.
          </p>
        </div>

        <div className="flex flex-col w-full max-w-xs gap-3 pt-4">
          <button
            type="button"
            onClick={() => router.push("/home")}
            className="w-full bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-md active:scale-98"
          >
            <Home className="w-5 h-5" />
            <span>Kembali ke Peta Level</span>
          </button>
        </div>
      </div>
    );
  }

  // ─── CORE GAMEPLAY LAYOUT ──────────────────────────────────────────────────
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-slate-950 max-w-md mx-auto relative">
      {/* 1. Header (ProgressBar + Exit + Hearts) */}
      <header className="sticky top-0 z-20 bg-white/95 dark:bg-slate-950/95 backdrop-blur-sm px-4 py-4 flex items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-900">
        <button
          type="button"
          onClick={handleExit}
          className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1.5 rounded-lg active:bg-slate-50 dark:active:bg-slate-900 cursor-pointer"
          aria-label="Keluar dari sesi"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        {/* Progress Bar */}
        <div className="flex-1 h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative">
          <div
            className="h-full bg-teal-500 rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Hearts Counter */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-50 dark:bg-rose-950/30 rounded-xl border border-rose-100 dark:border-rose-900/40">
          <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
          <span className="text-xs font-bold text-rose-600 dark:text-rose-400">
            {heartsRemaining}
          </span>
        </div>
      </header>

      {/* 2. Scrollable Question Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 pb-36">
        <div className="space-y-1 mb-2">
          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider">
            {lessonTitle}
          </p>
          <h2 className="text-xs font-semibold text-slate-400">
            Soal {activeIndex + 1} dari {totalQuestions}
          </h2>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-600 text-xs rounded-xl flex items-center gap-2">
            <XCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Mascot Character Display */}
        <div className="flex justify-center items-center py-3 h-36 my-1.5 overflow-visible">
          <MascotPlayer
            state={mascotState}
            character="tuntung"
            size="md"
            className="transition-all duration-300 hover:scale-105"
          />
        </div>

        {/* Question Renderer */}
        <QuestionRenderer question={activeQuestion} disabled={isSubmitting || isPending} />
      </main>

      {/* 3. Bottom Feedback Panel (DUOLINGO STYLE) */}
      <footer
        className={`sticky bottom-0 w-full border-t p-4 z-20 transition-all duration-200 ${
          currentStatus === "correct"
            ? "bg-emerald-50 border-emerald-200 dark:bg-slate-900 dark:border-emerald-950"
            : currentStatus === "wrong"
              ? "bg-rose-50 border-rose-200 dark:bg-slate-900 dark:border-rose-950"
              : "bg-white border-slate-100 dark:bg-slate-950 dark:border-slate-900"
        }`}
      >
        <div className="flex flex-col space-y-4">
          {/* Feedback details */}
          {currentStatus === "correct" && (
            <div className="flex items-start gap-3 animate-in fade-in slide-in-from-bottom-1 duration-150">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-emerald-800 dark:text-emerald-400">
                  Luar biasa! Benar.
                </h4>
                <p className="text-xs text-emerald-600 dark:text-emerald-500">Mendapatkan +2 XP</p>
              </div>
            </div>
          )}

          {currentStatus === "wrong" && (
            <div className="flex items-start gap-3 animate-in fade-in slide-in-from-bottom-1 duration-150">
              <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <h4 className="text-sm font-bold text-rose-800 dark:text-rose-400">
                  Jawaban kurang tepat
                </h4>
                <p className="text-xs text-rose-700 dark:text-rose-350">
                  Kunci:{" "}
                  <span className="font-semibold">
                    &quot;{activeState?.correctAnswerLabel}&quot;
                  </span>
                </p>
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-between gap-4">
            {isReviewed ? (
              <button
                type="button"
                onClick={handleContinue}
                disabled={isPending}
                className={`w-full font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer shadow-md active:scale-98 ${
                  currentStatus === "correct"
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-rose-600 hover:bg-rose-700 text-white"
                }`}
              >
                {isPending ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Menyimpan progres...</span>
                  </>
                ) : (
                  <>
                    <span>Lanjut</span>
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={handleCheckAnswer}
                disabled={!selectedOptionId || isSubmitting}
                className={`w-full font-semibold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer shadow-md active:scale-98 ${
                  selectedOptionId && !isSubmitting
                    ? "bg-amber-500 hover:bg-amber-600 text-white"
                    : "bg-slate-100 text-slate-400 border border-slate-200/50 cursor-not-allowed dark:bg-slate-900 dark:text-slate-600 dark:border-slate-800"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    <span>Memeriksa...</span>
                  </>
                ) : (
                  <span>Periksa Jawaban</span>
                )}
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
