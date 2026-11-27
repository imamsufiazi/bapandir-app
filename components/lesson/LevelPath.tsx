"use client";

import React, { useState } from "react";
import { LessonNode } from "./LessonNode";
import { UnitWithPathInfo } from "@/lib/actions/lesson";
import { Compass, Waves, ArrowRight, Award } from "lucide-react";

interface LevelPathProps {
  units: UnitWithPathInfo[];
}

export function LevelPath({ units }: LevelPathProps) {
  // Lift state up to track which popover is currently active
  // This ensures opening one tooltip automatically closes all other tooltips!
  const [activePopoverId, setActivePopoverId] = useState<string | null>(null);

  if (!units || units.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/20 flex items-center justify-center text-amber-500 animate-pulse">
          <Compass className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h3 className="text-sm font-black text-gray-800 dark:text-gray-200">Peta Level Kosong</h3>
          <p className="text-xs text-gray-400 dark:text-gray-500 max-w-xs leading-relaxed">
            Belum ada materi pelajaran yang dipublikasikan untuk kursus ini. Silakan hubungi admin.
          </p>
        </div>
      </div>
    );
  }

  // Counter to calculate smooth sinusoidal horizontal positions across unit boundaries
  let globalLessonIndex = 0;

  // Handler to close all popovers when tapping empty space on the river
  const handleMapBackgroundClick = () => {
    setActivePopoverId(null);
  };

  return (
    <div
      onClick={handleMapBackgroundClick}
      className="relative w-full max-w-md mx-auto min-h-screen pb-24 overflow-x-hidden cursor-default select-none"
    >
      {units.map((unit, unitIndex) => {
        // Theme color definitions for Unit banners
        const isOdd = unitIndex % 2 === 1;
        const bannerTheme = isOdd
          ? "from-emerald-500 to-teal-600 shadow-emerald-500/10 dark:from-emerald-600 dark:to-teal-700"
          : "from-[#e5a93b] to-amber-600 shadow-amber-500/10 dark:from-amber-600 dark:to-yellow-700";

        const textTheme = isOdd
          ? "text-teal-100 dark:text-teal-200"
          : "text-amber-100 dark:text-amber-200";

        const hasActivePopover = unit.lessons?.some((l) => `popover-${l.id}` === activePopoverId);

        return (
          <section
            key={unit.id}
            className="relative w-full mt-10 first:mt-4 transition-all duration-200"
          >
            {/* Unit Header Card (Premium Sasirangan-vibe Banner) */}
            <div className="px-4 relative z-20">
              <div
                className={`w-full p-5 rounded-3xl bg-gradient-to-r text-white shadow-lg flex items-center justify-between gap-4 overflow-hidden relative z-10 ${bannerTheme}`}
              >
                {/* Visual Water Ripple ornaments in background of the banner */}
                <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-white/10 filter blur-[8px] pointer-events-none" />
                <div className="absolute -left-6 -top-6 w-20 h-20 rounded-full bg-white/5 filter blur-[6px] pointer-events-none" />

                <div className="space-y-1 relative z-10 flex-1">
                  <span
                    className={`text-[10px] font-black tracking-widest uppercase opacity-90 flex items-center gap-1 ${textTheme}`}
                  >
                    <Waves className="w-3.5 h-3.5" />
                    Unit {unit.sort_order}
                  </span>

                  <h3 className="text-base font-black tracking-wide leading-tight">{unit.title}</h3>

                  {unit.description && (
                    <p
                      className={`text-[11px] font-medium leading-relaxed max-w-[260px] ${textTheme}`}
                    >
                      {unit.description}
                    </p>
                  )}
                </div>

                <div className="relative z-10 p-2 bg-white/10 dark:bg-black/10 rounded-2xl border border-white/10 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6 stroke-[1.75]" />
                </div>
              </div>
            </div>

            {/* Render Lesson Nodes inside this unit */}
            <div className="relative w-full py-4 px-6 flex flex-col justify-start">
              {unit.lessons && unit.lessons.length > 0 ? (
                (() => {
                  const sortedLessons = [...unit.lessons].sort(
                    (a, b) => a.sort_order - b.sort_order,
                  );
                  const M = sortedLessons.length;

                  // Generate winding river path
                  let riverPathD = "";
                  const samples = M * 15;
                  const startGlobalIndex = globalLessonIndex;

                  // Extend loop limits beyond [0, M] to let the river flow seamlessly behind unit banners and transition spacers
                  const startT = -1.2;
                  const endT = M + 1.2;
                  const totalT = endT - startT;

                  for (let s = 0; s <= samples; s++) {
                    const t = startT + (s / samples) * totalT;
                    const y = (t / M) * 100;

                    // Clamp t for x calculation to ensure rivers connect vertically without horizontal offset
                    let clampedT = t;
                    if (clampedT < -0.5) clampedT = -0.5;
                    if (clampedT > M - 0.5) clampedT = M - 0.5;

                    const nodeGlobalIndex = startGlobalIndex + clampedT;
                    const x = 50 + Math.sin(nodeGlobalIndex * 1.2) * 22;

                    // Rounding to 2 decimal places to minimize path size and completely avoid floats precision hydration warnings
                    const rx = x.toFixed(2);
                    const ry = y.toFixed(2);

                    if (s === 0) {
                      riverPathD += `M ${rx} ${ry}`;
                    } else {
                      riverPathD += ` L ${rx} ${ry}`;
                    }
                  }

                  // Increment the global counter for the next unit's calculations
                  globalLessonIndex += M;

                  return (
                    <>
                      {/* Premium Realistic Winding River SVG Background */}
                      <svg
                        className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-visible opacity-55 dark:opacity-45"
                        preserveAspectRatio="none"
                        viewBox="0 0 100 100"
                        suppressHydrationWarning={true}
                      >
                        <defs>
                          <linearGradient
                            id={`river-gradient-${unit.id}`}
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#38bdf8" />
                            <stop offset="45%" stopColor="#0ea5e9" />
                            <stop offset="75%" stopColor="#0d9488" />
                            <stop offset="100%" stopColor="#10b981" />
                          </linearGradient>
                          <linearGradient
                            id={`bank-gradient-${unit.id}`}
                            x1="0%"
                            y1="0%"
                            x2="0%"
                            y2="100%"
                          >
                            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.1" />
                            <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.15" />
                            <stop offset="100%" stopColor="#34d399" stopOpacity="0.1" />
                          </linearGradient>
                        </defs>

                        {/* River Bed / Bank (Wide sandy glow) */}
                        <path
                          d={riverPathD}
                          fill="none"
                          stroke={`url(#bank-gradient-${unit.id})`}
                          strokeWidth="24"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          suppressHydrationWarning={true}
                        />

                        {/* Main Winding River Water */}
                        <path
                          d={riverPathD}
                          fill="none"
                          stroke={`url(#river-gradient-${unit.id})`}
                          strokeWidth="14"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="drop-shadow-[0_2px_8px_rgba(13,148,136,0.3)] dark:drop-shadow-[0_2px_12px_rgba(13,148,136,0.15)]"
                          suppressHydrationWarning={true}
                        />

                        {/* Elegant Flowing Water Currents (Replacing stark road dashes with soft ripples) */}
                        <path
                          d={riverPathD}
                          fill="none"
                          stroke="#e0f2fe"
                          strokeWidth="1.25"
                          strokeOpacity="0.4"
                          strokeDasharray="24 36"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          suppressHydrationWarning={true}
                        />
                      </svg>

                      {/* Active-popover promoted wrapper for nodes, keeping river SVG z-0 sibling */}
                      <div className={`relative w-full ${hasActivePopover ? "z-30" : "z-10"}`}>
                        {sortedLessons.map((lesson, idx) => {
                          const nodeIndex = startGlobalIndex + idx;
                          return (
                            <LessonNode
                              key={lesson.id}
                              lesson={lesson}
                              index={nodeIndex}
                              activePopoverId={activePopoverId}
                              setActivePopoverId={setActivePopoverId}
                            />
                          );
                        })}
                      </div>
                    </>
                  );
                })()
              ) : (
                <div className="py-8 text-center text-[11px] font-bold text-gray-400 dark:text-gray-600">
                  Pelajaran belum tersedia
                </div>
              )}
            </div>

            {/* Elegant Unit Transition Divider */}
            {unitIndex < units.length - 1 && (
              <div className="flex justify-center items-center py-6 px-4 select-none relative z-20">
                <div className="flex items-center gap-2 text-[10px] font-black text-teal-500 dark:text-teal-400 tracking-wider uppercase bg-teal-50 dark:bg-amber-950/20 border border-teal-100 dark:border-amber-950/30 px-4 py-2 rounded-full shadow-sm animate-pulse">
                  <span>Melaju ke Sungai Berikutnya</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}
