"use client";

import React, { useEffect, useState } from "react";
import { Sparkles, Trophy, CheckCircle } from "lucide-react";
import { AccuracyRing } from "./AccuracyRing";
import { motion } from "motion/react";

interface ResultSummaryProps {
  xpGained: number;
  accuracy: number;
  totalQuestions: number;
  correctCount: number;
}

export function ResultSummary({
  xpGained,
  accuracy,
  totalQuestions,
  correctCount,
}: ResultSummaryProps) {
  const [xpDisplay, setXpDisplay] = useState(0);

  // Smooth count-up animation for XP
  useEffect(() => {
    if (xpGained <= 0) return;

    let start = 0;
    const duration = 1000; // 1 second
    const stepTime = Math.max(Math.floor(duration / xpGained), 15);

    const timer = setInterval(() => {
      start += 1;
      setXpDisplay(start);
      if (start >= xpGained) {
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [xpGained]);

  return (
    <div className="w-full space-y-6">
      {/* 3-grid statistics container */}
      <div className="grid grid-cols-3 gap-3">
        {/* XP CARD */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="flex flex-col items-center justify-between p-4 bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/40 rounded-2xl text-center relative overflow-hidden"
        >
          <div className="p-2 bg-amber-100 dark:bg-amber-900/40 rounded-full mb-2">
            <Trophy className="w-5 h-5 text-amber-500 fill-amber-500/10" />
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <span className="text-2xl font-extrabold text-amber-600 dark:text-amber-400">
              +{xpDisplay}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              XP Diraih
            </span>
          </div>
          <Sparkles className="w-3 h-3 text-amber-400 absolute top-2 right-2 animate-pulse" />
        </motion.div>

        {/* ACCURACY CARD */}
        {(() => {
          let cardBg = "bg-rose-50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900/40";
          if (accuracy >= 0.8) {
            cardBg =
              "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40";
          } else if (accuracy >= 0.5) {
            cardBg = "bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40";
          }

          return (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.2 }}
              className={`flex flex-col items-center justify-center p-4 ${cardBg} border rounded-2xl text-center`}
            >
              <AccuracyRing accuracy={accuracy} size={70} strokeWidth={6} />
            </motion.div>
          );
        })()}

        {/* CORRECT QUESTIONS CARD */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="flex flex-col items-center justify-between p-4 bg-teal-50 dark:bg-teal-950/20 border border-teal-100 dark:border-teal-900/40 rounded-2xl text-center"
        >
          <div className="p-2 bg-teal-100 dark:bg-teal-900/40 rounded-full mb-2">
            <CheckCircle className="w-5 h-5 text-teal-600" />
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <span className="text-xl font-extrabold text-teal-700 dark:text-teal-400">
              {correctCount} / {totalQuestions}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-0.5">
              Jawaban Benar
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
