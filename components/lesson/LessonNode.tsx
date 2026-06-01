"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Lock, Check, Play, BookOpen, Star, Sparkles } from "lucide-react";
import { LessonWithPathInfo } from "@/lib/actions/lesson";

interface LessonNodeProps {
  lesson: LessonWithPathInfo;
  index: number; // Global index across units to determine sinusoidal pathing
  onCloseOthers?: () => void;
  activePopoverId: string | null;
  setActivePopoverId: (id: string | null) => void;
}

export function LessonNode({
  lesson,
  index,
  activePopoverId,
  setActivePopoverId,
}: LessonNodeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const popoverId = `popover-${lesson.id}`;
  const isOpen = activePopoverId === popoverId;

  // sinusoidal horizontal position: oscillates between 20% and 80% (center is 50%)
  // We use index * 1.1 or 1.2 to give a gentle winding pattern
  const xOffsetPercent = Math.sin(index * 1.2) * 22; // max +-22% offset from center
  const leftPosition = 50 + xOffsetPercent;

  // Toggle popover on node click
  const handleNodeClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOpen) {
      setActivePopoverId(null);
    } else {
      setActivePopoverId(popoverId);
    }
  };

  // Close popover when clicking outside the component
  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setActivePopoverId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, setActivePopoverId]);

  // Determine state of the lesson node
  const isCompleted = lesson.completed;
  const isAvailable = lesson.unlocked && !lesson.completed;
  const isLocked = !lesson.unlocked;

  // UI styling depending on node status
  let statusStyle = "";
  let icon = null;

  if (isCompleted) {
    statusStyle = "bg-gradient-to-br from-amber-400 to-yellow-500 text-white border-4 border-amber-300 dark:border-amber-600 shadow-[0_4px_15px_rgba(245,158,11,0.3)] scale-100 hover:scale-105 active:scale-95";
    icon = <Check className="w-6 h-6 stroke-[3]" />;
  } else if (isAvailable) {
    statusStyle = "bg-gradient-to-br from-[#e5a93b] to-amber-500 text-white border-4 border-amber-200 dark:border-amber-900 shadow-[0_6px_20px_rgba(229,169,59,0.4)] scale-110 hover:scale-115 active:scale-100";
    icon = <Play className="w-6 h-6 stroke-[3] fill-current ml-0.5" />;
  } else {
    // Locked
    statusStyle = "bg-gray-200 dark:bg-amber-950/20 text-gray-400 dark:text-gray-600 border-4 border-gray-300 dark:border-amber-950/30 opacity-75 cursor-not-allowed";
    icon = <Lock className="w-5 h-5 stroke-[2.5]" />;
  }

  // Calculate dynamic popover shift and arrow position to prevent clipping on mobile screen edges
  // w-64 is 256px. The max xOffsetPercent is 22%, which translates to about 94px offset on max-w-md (430px) screen,
  // or about 79px on mobile (360px) screen.
  // We can dynamically compute the pixel shift based on the offset to keep the popover perfectly on-screen.
  const shiftMultiplier = 4; // 22 * 4 = 88px max shift
  const popoverXShift = -xOffsetPercent * shiftMultiplier;
  // Arrow position: opposite of the popover shift, converted to percentage of popover width (256px)
  const arrowLeftPercent = 50 + (xOffsetPercent * shiftMultiplier / 256) * 100;

  return (
    <div
      ref={containerRef}
      className={`relative my-8 flex flex-col items-center select-none transition-all duration-200 ${
        isOpen ? "z-30" : "z-10"
      }`}
      style={{ left: `${leftPosition}%`, transform: "translateX(-50%)" }}
    >
      {/* Active Pulse Ripples for the Available Lesson */}
      {isAvailable && (
        <div className="absolute w-24 h-24 -top-3 rounded-full pointer-events-none z-0">
          <span className="absolute inset-0 rounded-full bg-[#e5a93b]/20 border border-[#e5a93b]/40 animate-ping opacity-75" />
          <span className="absolute inset-2 rounded-full bg-[#e5a93b]/10 border border-[#e5a93b]/20 animate-pulse opacity-50" />
        </div>
      )}

      {/* Traditional Banjar River Ripple ornament background behind node */}
      <div className="absolute w-28 h-8 -bottom-3 bg-teal-500/5 dark:bg-teal-500/2 rounded-full filter blur-[4px] pointer-events-none z-0" />

      {/* Floating Level Node Button (Jukung/Teratai Floating Node) */}
      <button
        onClick={handleNodeClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 ${statusStyle}`}
        aria-label={`Pelajaran ${lesson.sort_order}: ${lesson.title} (${
          isCompleted ? "Selesai" : isAvailable ? "Tersedia" : "Terkunci"
        })`}
        disabled={false} // Clickable even if locked, to show tooltip explaining lock status
      >
        {/* Crown/Star accessory above a completed lesson */}
        {isCompleted && (
          <span className="absolute -top-3.5 bg-amber-400 text-white rounded-full p-0.5 border border-amber-300 shadow-sm animate-bounce">
            <Star className="w-3 h-3 fill-current text-white" />
          </span>
        )}
        {icon}
      </button>

      {/* Hover/Focus Lesson Title Mini-Tag (Always visible slightly for available/completed, hidden for locked unless hovered) */}
      {(!isLocked || isHovered) && (
        <div className="absolute top-18 bg-white/95 dark:bg-[#1b1511]/95 px-3 py-1 rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] border border-gray-100/50 dark:border-amber-950/10 pointer-events-none z-10 whitespace-nowrap transition-all duration-300">
          <span className="text-[10px] font-black text-gray-700 dark:text-gray-300 uppercase tracking-wider">
            {lesson.title}
          </span>
        </div>
      )}

      {isOpen && (
        <div 
          className="absolute z-40 bottom-20 w-64 p-4 bg-white dark:bg-[#1b1511] rounded-2xl shadow-[0_10px_30px_rgba(0,0,0,0.12)] border border-gray-100 dark:border-amber-950/20 text-center animate-in fade-in slide-in-from-bottom-2 duration-200"
          style={{ left: "50%", transform: `translateX(calc(-50% + ${popoverXShift}px))` }}
        >
          {/* Arrow */}
          <div 
            className="absolute bottom-[-8px] w-4 h-4 rotate-45 bg-white dark:bg-[#1b1511] border-r border-b border-gray-100 dark:border-amber-950/20" 
            style={{ left: `${arrowLeftPercent}%`, transform: "translateX(-50%) rotate(45deg)" }}
          />

          {/* Tooltip Content */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/40 text-[#e5a93b] text-[9px] font-extrabold tracking-wider uppercase flex items-center gap-1 border border-amber-200/20">
                <BookOpen className="w-2.5 h-2.5" />
                Lesson {lesson.sort_order}
              </span>
              
              <span className="text-[10px] font-black text-emerald-500 dark:text-emerald-400 uppercase tracking-widest flex items-center gap-0.5">
                <Sparkles className="w-3 h-3 fill-current" />
                +{lesson.xp_reward} XP
              </span>
            </div>

            <div className="text-left space-y-1">
              <h4 className="text-xs font-black text-gray-800 dark:text-gray-100 leading-tight">
                {lesson.title}
              </h4>
              <p className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                {isCompleted 
                  ? `Selesai dengan akurasi terbaik: ${lesson.best_accuracy ? `${Math.round(lesson.best_accuracy * 100)}%` : "100%"}`
                  : isAvailable 
                    ? "Siap untuk dipelajari. Ketuk tombol untuk mulai!"
                    : "Materi terkunci. Selesaikan materi sebelumnya untuk membuka."}
              </p>
            </div>

            {/* Action Button */}
            {isLocked ? (
              <div className="w-full py-2.5 px-4 rounded-xl bg-gray-100 dark:bg-amber-950/10 text-gray-400 dark:text-gray-600 font-extrabold text-xs flex items-center justify-center gap-1.5 border border-gray-200/50 dark:border-amber-950/5 cursor-not-allowed">
                <Lock className="w-3.5 h-3.5" />
                Masih Terkunci
              </div>
            ) : (
              <Link
                href={`/lesson/${lesson.id}`}
                className={`w-full py-2.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer ${
                  isCompleted
                    ? "bg-amber-50 dark:bg-amber-950/30 text-[#e5a93b] hover:bg-amber-100 dark:hover:bg-amber-950/50 border border-amber-200/30"
                    : "bg-[#e5a93b] hover:bg-[#c8922c] text-white active:scale-[0.98] shadow-amber-500/10"
                }`}
              >
                {isCompleted ? (
                  <>
                    <Star className="w-3.5 h-3.5" />
                    Belajar Lagi
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Mulai Belajar
                  </>
                )}
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
