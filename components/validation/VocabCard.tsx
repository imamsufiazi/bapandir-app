"use client";

import React from "react";
import { HelpCircle, MapPin } from "lucide-react";
import { Vocabulary, ValidationStatus } from "@/types";
import { ValidationBadge } from "./ValidationBadge";
import FlagContentButton from "./FlagContentButton";
import { AudioPlayerMini } from "../lesson/AudioPlayerMini";

interface VocabCardProps {
  vocab: Vocabulary & {
    audio_url?: string | null;
    audio_validation_status?: ValidationStatus | null;
  };
}

export function VocabCard({ vocab }: VocabCardProps) {
  // Map dialect keys to human-friendly Indonesian text
  const getDialectLabel = (dialect: string) => {
    switch (dialect) {
      case "hulu":
        return "Dialek Hulu";
      case "kuala":
        return "Dialek Kuala";
      case "unknown":
      default:
        return "Dialek Umum";
    }
  };

  // Map POS (Part of Speech) to human-friendly text
  const getPosLabel = (pos: string | null) => {
    if (!pos) return null;
    const cleanPos = pos.toLowerCase();
    if (cleanPos.includes("noun") || cleanPos.includes("nomina") || cleanPos.includes("benda")) {
      return "Nomina";
    }
    if (cleanPos.includes("verb") || cleanPos.includes("verba") || cleanPos.includes("kerja")) {
      return "Verba";
    }
    if (cleanPos.includes("adj") || cleanPos.includes("sifat")) {
      return "Adjektiva";
    }
    if (cleanPos.includes("adv") || cleanPos.includes("keterangan")) {
      return "Adverbia";
    }
    if (cleanPos.includes("pron") || cleanPos.includes("ganti")) {
      return "Pronomina";
    }
    return pos; // Fallback to raw string
  };

  const posLabel = getPosLabel(vocab.pos);

  return (
    <div className="relative group bg-white dark:bg-[#1a1411] border border-slate-100 dark:border-amber-950/20 hover:border-amber-500/30 dark:hover:border-amber-500/40 rounded-2xl p-5 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between">
      {/* Sasirangan subtle accent light effect wrapped in a rounded overflow-hidden mask */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none z-0">
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all duration-300" />
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-teal-500/5 rounded-full blur-lg group-hover:bg-teal-500/10 transition-all duration-300" />
      </div>

      <div className="relative flex flex-wrap justify-between items-start gap-y-2 gap-x-4 mb-4">
        {/* Left Side: Word and POS */}
        <div className="space-y-1 min-w-[140px] flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-xl font-extrabold text-slate-800 dark:text-slate-100 tracking-wide font-sans break-words">
              {vocab.banjar}
            </h3>
            {posLabel && (
              <span className="inline-flex items-center px-2 py-0.5 text-[9px] font-bold bg-slate-50 dark:bg-[#261d19] text-slate-500 dark:text-amber-400/80 border border-slate-100 dark:border-amber-950/30 rounded-md uppercase tracking-wider">
                {posLabel}
              </span>
            )}
          </div>
          <p className="text-sm font-medium text-slate-500 dark:text-slate-400 break-words">
            {vocab.indonesian}
          </p>
        </div>

        {/* Right Side: Validation status and Flag Button */}
        <div className="flex-shrink-0 z-10 flex items-center gap-1.5">
          <ValidationBadge status={vocab.validation_status} confidence={vocab.ai_confidence} />
          <FlagContentButton vocabId={vocab.id} showText={false} />
        </div>
      </div>

      {/* Middle Section: Examples and Details */}
      <div className="relative space-y-3.5 pt-1 mb-4 flex-grow border-t border-dashed border-slate-100 dark:border-amber-950/20">
        {/* Dialect Info */}
        <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
          <MapPin className="w-3.5 h-3.5 text-slate-350 dark:text-slate-600" />
          <span className="font-semibold">{getDialectLabel(vocab.dialect)}</span>
        </div>

        {/* Examples (if present) */}
        {vocab.example_banjar && (
          <div className="bg-slate-50 dark:bg-[#201914]/50 border border-slate-100/50 dark:border-amber-950/10 rounded-xl p-3 space-y-1">
            <p className="text-xs font-bold text-slate-700 dark:text-slate-200 italic font-sans leading-relaxed">
              &ldquo;{vocab.example_banjar}&rdquo;
            </p>
            {vocab.example_indonesian && (
              <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-normal">
                {vocab.example_indonesian}
              </p>
            )}
          </div>
        )}

        {/* Cultural Note (if present) */}
        {vocab.cultural_note && (
          <div className="flex items-start gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/10 rounded-lg p-2 leading-relaxed">
            <HelpCircle className="w-3.5 h-3.5 text-amber-500 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <span>
              <strong className="text-amber-600 dark:text-amber-300 font-semibold">
                Info Budaya:
              </strong>{" "}
              {vocab.cultural_note}
            </span>
          </div>
        )}
      </div>

      {/* Bottom Section: Audio Actions (if audio is provided) */}
      {vocab.audio_url && (
        <div className="flex justify-end pt-2 border-t border-slate-100/60 dark:border-amber-950/10">
          <AudioPlayerMini
            audioId={vocab.id}
            audioUrl={vocab.audio_url}
            validationStatus={vocab.audio_validation_status ?? "ai_generated"}
            autoPlay={false}
            size="sm"
          />
        </div>
      )}
    </div>
  );
}
