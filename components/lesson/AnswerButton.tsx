"use client";

import React from "react";
import { Check, X } from "lucide-react";

interface AnswerButtonProps {
  label: string;
  state: "default" | "selected" | "correct" | "wrong";
  onClick: () => void;
  disabled?: boolean;
  index?: number; // Optional index for A, B, C labeling
}

export function AnswerButton({
  label,
  state,
  onClick,
  disabled = false,
  index,
}: AnswerButtonProps) {
  // Letters A, B, C, D based on index
  const labelLetter = index !== undefined ? String.fromCharCode(65 + index) : null;

  // Class mapping for states
  let btnClasses =
    "border-2 text-left w-full p-4 rounded-xl flex items-center justify-between transition-all duration-150 select-none text-base cursor-pointer font-medium ";
  let indicatorClasses =
    "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border transition-all duration-150 ";
  let indicatorContent: React.ReactNode = labelLetter;

  if (state === "default") {
    btnClasses +=
      "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-slate-300 dark:hover:border-slate-700 active:bg-slate-50 dark:active:bg-slate-950 shadow-sm";
    indicatorClasses +=
      "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-850";
  } else if (state === "selected") {
    btnClasses +=
      "border-amber-500 bg-amber-50/50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/20 dark:text-amber-100 shadow-md ring-2 ring-amber-500/20";
    indicatorClasses += "border-amber-500 bg-amber-500 text-white shadow-sm";
  } else if (state === "correct") {
    btnClasses +=
      "border-emerald-500 bg-emerald-50 text-emerald-950 dark:border-emerald-400 dark:bg-emerald-950/30 dark:text-emerald-300 shadow-sm font-semibold";
    indicatorClasses += "border-emerald-500 bg-emerald-500 text-white";
    indicatorContent = <Check className="w-4 h-4 stroke-[3px]" />;
  } else if (state === "wrong") {
    btnClasses +=
      "border-rose-500 bg-rose-50 text-rose-950 dark:border-rose-400 dark:bg-rose-950/30 dark:text-rose-300 shadow-sm font-semibold";
    indicatorClasses += "border-rose-500 bg-rose-500 text-white";
    indicatorContent = <X className="w-4 h-4 stroke-[3px]" />;
  }

  // Adjust for disabled states
  if (disabled && state === "default") {
    btnClasses =
      "border-2 text-left w-full p-4 rounded-xl flex items-center justify-between select-none text-base border-slate-100 dark:border-slate-900 bg-slate-50/50 dark:bg-slate-900/50 text-slate-400 dark:text-slate-600 cursor-not-allowed opacity-60";
    indicatorClasses =
      "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-bold border border-slate-100 bg-slate-100 text-slate-300 dark:border-slate-850 dark:bg-slate-900";
  }

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`${btnClasses} active:scale-[0.99] transform`}
      aria-label={`${labelLetter ? `Opsi ${labelLetter}: ` : ""}${label}`}
    >
      <span className="flex-1 pr-3 break-words text-[15px]">{label}</span>

      {/* Circle letter/icon indicator for best accessibility (WCAG AA - don't rely only on colors) */}
      <span className={indicatorClasses}>{indicatorContent}</span>
    </button>
  );
}
