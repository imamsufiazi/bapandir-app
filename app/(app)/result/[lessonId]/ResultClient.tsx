"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { useSessionStore } from "@/stores/sessionStore";
import MascotPlayer from "@/components/character/MascotPlayer";
import { ResultSummary } from "@/components/lesson/ResultSummary";
import { StreakCelebration } from "@/components/lesson/StreakCelebration";
import { motion } from "motion/react";
import Button from "@/components/ui/Button";

interface ResultClientProps {
  lessonTitle: string;
  fallbackData: {
    accuracy: number;
    correctCount: number;
    totalQuestions: number;
    xpGained: number;
    streakCount: number;
  };
}

export function ResultClient({ lessonTitle, fallbackData }: ResultClientProps) {
  const router = useRouter();
  const { summary, resetSession } = useSessionStore();

  // Resolve whether we use Zustand data or server fallback
  const isZustandAvailable = summary !== null;

  const displayData = isZustandAvailable
    ? {
        accuracy: summary.accuracy,
        correctCount: summary.correctCount,
        totalQuestions: summary.totalQuestions,
        xpGained: summary.totalXpGained,
        streakCount: summary.completionResult?.newStreak ?? fallbackData.streakCount,
      }
    : fallbackData;

  // Clean up session state on unmount
  useEffect(() => {
    return () => {
      resetSession();
    };
  }, [resetSession]);

  // Dynamically remove AppLayout's pb-20 padding during focused result screen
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

  const handleFinish = () => {
    resetSession();
    router.push("/home");
  };

  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-slate-950 max-w-md mx-auto px-4 py-8 justify-between relative overflow-hidden">
      {/* Background Sasirangan Wave Graphic */}
      <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-sasirangan-yellow-light/10 dark:from-amber-950/10 to-transparent pointer-events-none select-none" />

      {/* Top Section: Celebration Header */}
      <div className="flex flex-col items-center text-center space-y-3 pt-6 z-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 100, delay: 0.1 }}
          className="relative"
        >
          {/* Mascot in celebrate state */}
          <MascotPlayer state="celebrate" size="lg" className="drop-shadow-xl" />
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
            className="absolute -top-2 -right-2 text-sasirangan-yellow"
          >
            <Sparkles className="w-8 h-8 fill-amber-400/20" />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="space-y-1.5"
        >
          <h1 className="text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
            Tuntung Belajar!
          </h1>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
            Kamu telah menyelesaikan materi{" "}
            <span className="text-amber-500 dark:text-amber-400 font-bold">
              &quot;{lessonTitle}&quot;
            </span>
          </p>
        </motion.div>
      </div>

      {/* Middle Section: Summary Statistics Cards */}
      <div className="flex-1 flex flex-col justify-center py-8 space-y-6 z-10 w-full">
        {/* Results Metrics Cards */}
        <ResultSummary
          xpGained={displayData.xpGained}
          accuracy={displayData.accuracy}
          totalQuestions={displayData.totalQuestions}
          correctCount={displayData.correctCount}
        />

        {/* Streak Celebration Card */}
        {displayData.streakCount > 0 && <StreakCelebration streakCount={displayData.streakCount} />}
      </div>

      {/* Bottom Section: Continue Action CTA */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.5 }}
        className="w-full pt-4 pb-6 z-10"
      >
        <Button
          onClick={handleFinish}
          rightIcon={<ArrowRight className="w-5 h-5" />}
          className="w-full py-4 text-base font-extrabold cursor-pointer transition-transform active:scale-98"
          size="lg"
        >
          Lanjut ke Home
        </Button>
      </motion.div>
    </div>
  );
}
