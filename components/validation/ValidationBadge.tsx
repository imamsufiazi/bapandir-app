"use client";

import React, { useState } from "react";
import { Check, Zap, Flag, AlertTriangle, HelpCircle } from "lucide-react";
import { ValidationStatus } from "@/types";

interface ValidationBadgeProps {
  status: ValidationStatus;
  confidence?: number | null;
  size?: "sm" | "md";
}

export function ValidationBadge({ status, confidence, size = "sm" }: ValidationBadgeProps) {
  const [showTooltip, setShowTooltip] = useState(false);

  // Check if confidence is low for AI-generated content
  const isLowConfidence =
    status === "ai_generated" &&
    confidence !== undefined &&
    confidence !== null &&
    confidence < 0.5;

  // Determine styles, icons, and text based on status
  let icon = <HelpCircle className="w-3.5 h-3.5" />;
  let label = "Tidak Diketahui";
  let bgClass = "bg-slate-100 text-slate-700 border-slate-200";
  let tooltipText = "Status validasi tidak diketahui.";

  if (status === "human_validated") {
    icon = <Check className="w-3.5 h-3.5 stroke-[3px]" />;
    label = "Tervalidasi";
    bgClass =
      "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/30 dark:text-emerald-400 dark:border-emerald-900/50";
    tooltipText = "Konten ini sudah diperiksa dan disetujui oleh penutur asli.";
  } else if (status === "ai_generated") {
    if (isLowConfidence) {
      icon = <AlertTriangle className="w-3.5 h-3.5 text-amber-600 animate-pulse" />;
      label = "Perlu Tinjauan Khusus";
      bgClass =
        "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/30 dark:text-rose-400 dark:border-rose-900/50";
      tooltipText = `Dihasilkan oleh AI dengan tingkat keyakinan rendah (${Math.round((confidence ?? 0) * 100)}%). Butuh verifikasi manusia segera.`;
    } else {
      icon = <Zap className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500" />;
      label = "Belum Ditinjau";
      bgClass =
        "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/30 dark:text-amber-400 dark:border-amber-900/50";
      tooltipText = "Dihasilkan otomatis oleh AI dan belum diverifikasi manusia.";
    }
  } else if (status === "flagged") {
    icon = <Flag className="w-3.5 h-3.5 fill-slate-500 stroke-slate-500" />;
    label = "Dilaporkan";
    bgClass =
      "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
    tooltipText = "Konten ini dilaporkan bermasalah oleh pengguna lain dan sedang ditinjau.";
  } else if (status === "rejected") {
    icon = <AlertTriangle className="w-3.5 h-3.5" />;
    label = "Ditolak";
    bgClass =
      "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/30 dark:text-red-400 dark:border-red-900/50";
    tooltipText = "Konten ini dinilai tidak akurat oleh validator dan dinonaktifkan.";
  }

  const paddingClass = size === "sm" ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-1 text-xs";

  return (
    <div className="relative inline-block select-none">
      {/* Badge Button */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setShowTooltip(!showTooltip);
        }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`flex items-center gap-1 font-medium border rounded-full transition-all duration-200 shadow-sm active:scale-95 cursor-pointer ${bgClass} ${paddingClass}`}
        aria-label={`${label}: ${tooltipText}`}
      >
        {icon}
        <span>{label}</span>
      </button>

      {/* Interactive Tooltip Popover */}
      {showTooltip && (
        <div
          className="absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 text-xs text-white bg-slate-900/95 dark:bg-slate-800 border border-slate-700/50 rounded-lg shadow-xl animate-in fade-in slide-in-from-bottom-1 duration-150 backdrop-blur-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="relative">
            <p className="font-semibold text-[11px] border-b border-slate-700 pb-1 mb-1 flex items-center gap-1">
              {icon} {label}
            </p>
            <p className="text-[10px] leading-relaxed text-slate-300">{tooltipText}</p>
            {/* Tooltip Arrow */}
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900/95 dark:bg-slate-800 border-r border-b border-slate-700/50 rotate-45"
              style={{ marginTop: "3px" }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
