"use client";

import React from "react";
import { Flame } from "lucide-react";
import { motion } from "framer-motion";
import { useUserProgressStore } from "@/stores/userProgressStore";

interface StreakCounterProps {
  streak?: number;
  isActiveToday?: boolean;
  className?: string;
}

export default function StreakCounter({
  streak: propStreak,
  isActiveToday: propIsActiveToday,
  className = "",
}: StreakCounterProps) {
  const streakData = useUserProgressStore((state) => state.streak);

  // If streak or active status is passed as props, use them (useful for result page animations)
  // Otherwise, read from Zustand store with timezone-aware calculation.
  const currentStreak = propStreak ?? streakData?.current_streak ?? 0;
  
  const getIsActiveToday = () => {
    if (propIsActiveToday !== undefined) return propIsActiveToday;
    if (!streakData || !streakData.last_active_date) return false;
    
    try {
      const userTimezone = streakData.timezone || "Asia/Makassar";
      const formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: userTimezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
      });
      const todayStr = formatter.format(new Date());
      return streakData.last_active_date === todayStr;
    } catch (err) {
      console.error("Gagal format zona waktu untuk streak:", err);
      return false;
    }
  };

  const isActive = getIsActiveToday() && currentStreak > 0;

  if (!streakData && propStreak === undefined) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-amber-950/20 text-gray-400">
        <Flame className="w-5 h-5 text-gray-300" />
        <span className="w-4 h-4 rounded bg-gray-200 dark:bg-amber-950/40 animate-pulse" />
      </div>
    );
  }

  return (
    <div
      className={`flex items-center select-none font-bold ${className}`}
      aria-label={`Streak: ${currentStreak} hari`}
    >
      <div
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all duration-300 ${
          isActive
            ? "bg-[#ff9600]/10 text-[#ff9600] border-[#ff9600]/20 shadow-[0_2px_8px_rgba(255,150,0,0.15)]"
            : "bg-white dark:bg-[#1b1511] text-gray-400 dark:text-gray-500 border-gray-100 dark:border-amber-950/20 shadow-[0_2px_6px_rgba(0,0,0,0.02)]"
        }`}
      >
        {/* Flame Icon with subtle glow and motion scale animation */}
        <motion.div
          animate={isActive ? { scale: [1, 1.08, 1] } : {}}
          transition={isActive ? { repeat: Infinity, duration: 2, ease: "easeInOut" } : {}}
        >
          <Flame
            className={`w-5 h-5 transition-all duration-300 ${
              isActive
                ? "fill-current text-[#ff9600] drop-shadow-[0_2px_4px_rgba(255,150,0,0.4)]"
                : "text-gray-300 dark:text-gray-600 fill-none"
            }`}
          />
        </motion.div>

        {/* Streak Counter Number */}
        <span
          className={`text-sm font-black tracking-wide transition-colors duration-300 ${
            isActive ? "text-[#ff9600]" : "text-gray-500 dark:text-gray-400"
          }`}
        >
          {currentStreak}
        </span>
      </div>
    </div>
  );
}
