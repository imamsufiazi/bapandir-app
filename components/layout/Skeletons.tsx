import React from "react";
import Skeleton from "../ui/Skeleton";

// Skeleton for Top Header in gamified pages
export function HeaderSkeleton() {
  return (
    <div className="w-full flex items-center justify-between px-6 py-4 bg-white/50 dark:bg-[#1b1511]/50 backdrop-blur-md border-b border-gray-100 dark:border-amber-950/20">
      <div className="flex items-center gap-3 w-1/3">
        <Skeleton variant="circular" className="w-9 h-9 shrink-0" />
        <Skeleton variant="text" className="h-5 w-24" />
      </div>
      <div className="flex items-center gap-4">
        <Skeleton variant="rectangular" className="w-14 h-8 rounded-full" />
        <Skeleton variant="rectangular" className="w-14 h-8 rounded-full" />
      </div>
    </div>
  );
}

// Skeleton for the gamified Lesson Path Map (Home Page)
export function LessonMapSkeleton() {
  return (
    <div className="w-full flex flex-col items-center py-8 space-y-12">
      {/* Unit header skeleton */}
      <div className="w-11/12 max-w-sm rounded-3xl p-6 bg-white/60 dark:bg-[#201914]/60 border border-gray-100 dark:border-amber-950/15 flex flex-col space-y-2">
        <Skeleton variant="text" className="h-4 w-1/4" />
        <Skeleton variant="text" className="h-7 w-2/3" />
        <Skeleton variant="text" className="h-4.5 w-full" />
      </div>

      {/* Stepping level nodes (Duolingo style serpentine map) */}
      <div className="flex flex-col items-center w-full space-y-8 relative">
        <div className="flex justify-center w-full">
          <Skeleton variant="circular" className="w-20 h-20 shadow-md" />
        </div>
        <div className="flex justify-center w-full translate-x-8">
          <Skeleton variant="circular" className="w-16 h-16" />
        </div>
        <div className="flex justify-center w-full -translate-x-8">
          <Skeleton variant="circular" className="w-16 h-16" />
        </div>
        <div className="flex justify-center w-full">
          <Skeleton variant="circular" className="w-18 h-18" />
        </div>
        <div className="flex justify-center w-full translate-x-6">
          <Skeleton variant="circular" className="w-16 h-16" />
        </div>
      </div>
    </div>
  );
}

// Skeleton for the Profile statistics page
export function ProfileSkeleton() {
  return (
    <div className="w-full px-6 py-8 flex flex-col space-y-8">
      {/* Avatar & Username Card */}
      <div className="flex items-center gap-4 bg-white/40 dark:bg-[#201914]/40 rounded-3xl p-5 border border-gray-100 dark:border-amber-950/10">
        <Skeleton variant="circular" className="w-16 h-16 shrink-0" />
        <div className="flex-1 space-y-2">
          <Skeleton variant="text" className="h-6 w-1/2" />
          <Skeleton variant="text" className="h-4 w-1/3" />
        </div>
      </div>

      {/* Profile statistics grid */}
      <div className="grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="p-4 bg-white/50 dark:bg-[#201914]/50 rounded-2xl border border-gray-100 dark:border-amber-950/10 flex flex-col space-y-2"
          >
            <Skeleton variant="circular" className="w-8 h-8" />
            <Skeleton variant="text" className="h-5 w-1/2" />
            <Skeleton variant="text" className="h-3.5 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

// Skeleton for Vocabulary / Kamus list view
export function VocabularySkeleton() {
  return (
    <div className="w-full px-6 py-6 space-y-4">
      <Skeleton variant="rectangular" className="h-11 w-full rounded-xl" />
      {Array.from({ length: 5 }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 bg-white/50 dark:bg-[#201914]/50 rounded-2xl border border-gray-100 dark:border-amber-950/10 flex items-center justify-between"
        >
          <div className="flex flex-col space-y-2 w-2/3">
            <Skeleton variant="text" className="h-5 w-1/2" />
            <Skeleton variant="text" className="h-4 w-full" />
          </div>
          <Skeleton variant="rectangular" className="w-24 h-6 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  );
}
