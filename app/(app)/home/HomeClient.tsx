"use client";

import React from "react";
import { useUserProgressStore } from "@/stores/userProgressStore";
import { XPBar, HeartsDisplay, StreakCounter } from "@/components/gamification";
import { LevelPath } from "@/components/lesson";
import { Sparkles, Compass } from "lucide-react";
import { UnitWithPathInfo } from "@/lib/actions/lesson";

interface HomeClientProps {
  coursePath: UnitWithPathInfo[];
}

export function HomeClient({ coursePath }: HomeClientProps) {
  const { profile, xp } = useUserProgressStore();

  const displayName = profile?.display_name || profile?.username || "Pengguna";
  const dailyGoal = profile?.learn_goal_xp_daily ?? 30;
  const currentXp = Number(xp?.total_xp ?? 0);

  // Calculate daily XP progress (clamp to dailyGoal)
  const dailyProgress = Math.min(dailyGoal, currentXp);

  return (
    <div className="flex flex-col min-h-full bg-amber-50/20 dark:bg-[#120d0a] pb-6">
      {/* Premium Top Bar Dashboard Header */}
      <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-[#1b1511]/80 backdrop-blur-md border-b border-gray-100 dark:border-amber-950/10 px-4 py-3 flex items-center justify-between shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
        {/* Profile Info / Avatar */}
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-full bg-amber-100 dark:bg-amber-950/30 flex items-center justify-center border border-amber-200/50 dark:border-amber-900/30 shadow-sm overflow-hidden">
            {profile?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-sm font-black text-[#e5a93b] dark:text-[#f3c26d] uppercase">
                {displayName.substring(0, 2)}
              </span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
              Level 1
            </span>
            <span className="text-xs font-extrabold text-gray-800 dark:text-gray-200 leading-none">
              {displayName}
            </span>
          </div>
        </div>

        {/* Gamification Stats indicators */}
        <div className="flex items-center gap-2">
          <StreakCounter />
          <HeartsDisplay showRefillTimer={true} />
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 px-4 py-6 space-y-6 max-w-md mx-auto w-full relative z-10">
        {/* Daily Goal Card */}
        <section className="bg-white dark:bg-[#1b1511] border border-gray-100 dark:border-amber-950/20 rounded-2xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.02)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.2)]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-[#e5a93b]">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-sm font-black text-gray-800 dark:text-gray-100 uppercase tracking-wide">
                Target Harian
              </h2>
            </div>
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
              {dailyProgress} / {dailyGoal} XP
            </span>
          </div>

          <XPBar current={dailyProgress} total={dailyGoal} variant="xp" showLabel={false} />

          <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500 mt-2 text-center">
            {dailyProgress >= dailyGoal
              ? "Hebat! Anda telah mencapai target belajar hari ini."
              : `Dapatkan ${dailyGoal - dailyProgress} XP lagi untuk menyelesaikan target hari ini.`}
          </p>
        </section>

        {/* Level Path Section */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-1 h-5 rounded-full bg-[#e5a93b]" />
            <h2 className="text-base font-black text-gray-800 dark:text-gray-100 uppercase tracking-wide flex items-center gap-1.5">
              <Compass className="w-5 h-5 text-[#e5a93b]" />
              Peta Level Belajar
            </h2>
          </div>

          <div className="w-full bg-white dark:bg-[#1b1511] border border-gray-100 dark:border-amber-950/20 rounded-3xl p-1 shadow-sm overflow-hidden">
            <LevelPath units={coursePath} />
          </div>
        </section>
      </main>
    </div>
  );
}
