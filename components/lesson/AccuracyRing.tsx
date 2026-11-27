"use client";

import React from "react";
import { motion } from "motion/react";

interface AccuracyRingProps {
  accuracy: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
}

export function AccuracyRing({ accuracy, size = 120, strokeWidth = 10 }: AccuracyRingProps) {
  // Normalize accuracy value
  const validAccuracy = Math.min(Math.max(accuracy, 0), 1);
  const percentage = Math.round(validAccuracy * 100);

  // SVG parameters
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - validAccuracy * circumference;

  // Determine colors based on performance
  let strokeColor = "stroke-rose-500 dark:stroke-rose-400";
  let ringBgColor = "stroke-slate-100 dark:stroke-slate-800";
  let textColor = "text-rose-700 dark:text-rose-300";

  if (validAccuracy >= 0.8) {
    strokeColor = "stroke-emerald-500 dark:stroke-emerald-400";
    ringBgColor = "stroke-emerald-100/40 dark:stroke-emerald-900/10";
    textColor = "text-emerald-700 dark:text-emerald-300";
  } else if (validAccuracy >= 0.5) {
    strokeColor = "stroke-amber-500 dark:stroke-amber-400";
    ringBgColor = "stroke-amber-100/40 dark:stroke-amber-900/10";
    textColor = "text-amber-700 dark:text-amber-300";
  }

  return (
    <div className="flex flex-col items-center justify-center relative select-none">
      <div className="relative flex items-center justify-center">
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background Ring */}
          <circle
            className={`transition-colors duration-300 ${ringBgColor}`}
            strokeWidth={strokeWidth}
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
          {/* Foreground Animated Ring */}
          <motion.circle
            className={`transition-colors duration-300 ${strokeColor}`}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            strokeLinecap="round"
            fill="transparent"
            r={radius}
            cx={size / 2}
            cy={size / 2}
          />
        </svg>

        {/* Percentage Label */}
        <div
          className={`absolute inset-0 flex flex-col items-center justify-center text-center notranslate ${textColor}`}
          translate="no"
        >
          <span className={`${size < 100 ? "text-[14px]" : "text-xl"} font-black leading-none`}>
            {percentage}%
          </span>
          <span
            className={`${size < 100 ? "text-[8px]" : "text-[9px]"} font-extrabold uppercase tracking-wider opacity-85 mt-1 leading-none`}
          >
            Akurasi
          </span>
        </div>
      </div>
    </div>
  );
}
