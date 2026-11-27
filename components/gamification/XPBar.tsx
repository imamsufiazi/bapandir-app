"use client";

import React from "react";
import { motion } from "framer-motion";

interface XPBarProps {
  current: number;
  total: number;
  variant?: "xp" | "lesson" | "success";
  showLabel?: boolean;
}

export default function XPBar({ current, total, variant = "xp", showLabel = false }: XPBarProps) {
  const percentage = total > 0 ? Math.min(100, Math.max(0, (current / total) * 100)) : 0;

  // Determine color theme based on variant
  let barColorClass = "bg-[#2bbaef]"; // Default Electric Cyan for XP
  if (variant === "lesson") {
    barColorClass = "bg-[#e5a93b]"; // Sasirangan Yellow (Kunyit Gold) for Lesson Progression
  } else if (variant === "success") {
    barColorClass = "bg-[#58cc02]"; // Success Green for completed
  }

  return (
    <div className="w-full flex flex-col gap-1.5" aria-label={`Progres: ${current} dari ${total}`}>
      <div className="relative w-full h-4 bg-gray-200/60 dark:bg-amber-950/20 rounded-full overflow-hidden shadow-inner">
        {/* Animated Inner Bar */}
        <motion.div
          className={`h-full ${barColorClass} rounded-full`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          role="progressbar"
          aria-valuenow={current}
          aria-valuemin={0}
          aria-valuemax={total}
        />

        {/* Sasirangan Motif highlight overlay for a premium look */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent pointer-events-none mix-blend-overlay" />
      </div>

      {showLabel && (
        <div className="flex justify-between items-center text-[11px] font-bold text-gray-500 dark:text-gray-400 px-1">
          <span>{variant === "xp" ? "XP" : "Soal"}</span>
          <span>
            {current} / {total}
          </span>
        </div>
      )}
    </div>
  );
}
