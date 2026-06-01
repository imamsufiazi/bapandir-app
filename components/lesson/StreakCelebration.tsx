"use client";

import React from "react";
import { Flame } from "lucide-react";
import { motion } from "motion/react";

interface StreakCelebrationProps {
  streakCount: number;
}

export function StreakCelebration({ streakCount }: StreakCelebrationProps) {
  if (streakCount <= 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, delay: 0.4 }}
      className="w-full flex flex-col items-center justify-center p-6 bg-gradient-to-tr from-amber-500/10 via-orange-500/10 to-transparent border border-orange-200/40 dark:border-orange-500/20 rounded-3xl relative overflow-hidden"
    >
      {/* Glow effect */}
      <div className="absolute -inset-10 bg-orange-500/5 blur-3xl rounded-full select-none" />

      {/* Flame Icon Container with pulser */}
      <div className="relative mb-4 z-10">
        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-16 h-16 bg-gradient-to-tr from-orange-500 to-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-orange-500/30 border border-orange-400"
        >
          <Flame className="w-10 h-10 text-white fill-white/10" />
        </motion.div>
        
        {/* Particle circles around flame */}
        <span className="absolute -top-1 -left-1 w-2.5 h-2.5 bg-amber-400 rounded-full animate-ping" />
        <span className="absolute -bottom-1 -right-1 w-3 h-3 bg-orange-400 rounded-full animate-bounce" />
      </div>

      <div className="text-center space-y-1.5 z-10">
        <h3 className="text-xl font-black text-slate-800 dark:text-orange-50 tracking-tight">
          Streak {streakCount} Hari!
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed mx-auto">
          {streakCount === 1
            ? "Langkah awal yang luar biasa! Pertahankan semangat belajarmu besok!"
            : "Luar biasa! Jaga konsistensi belajarmu hari demi hari agar tidak terputus!"}
        </p>
      </div>
    </motion.div>
  );
}
