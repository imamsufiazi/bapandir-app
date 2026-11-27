"use client";

import React from "react";
import { useSessionStore } from "@/stores/sessionStore";
import { useAudioStore } from "@/stores/audioStore";
import { QuestionWithPayload } from "@/lib/actions/lesson";
import { AudioPlayerMini } from "./AudioPlayerMini";
import { AnswerButton } from "./AnswerButton";
import { ValidationBadge, FlagContentButton } from "../validation";
import { AlertCircle } from "lucide-react";

interface ListenChooseQuestionProps {
  question: QuestionWithPayload;
  disabled?: boolean;
}

export function ListenChooseQuestion({ question, disabled = false }: ListenChooseQuestionProps) {
  // Read state and actions from session store
  const questionState = useSessionStore((s) => s.questionStates[question.id]);
  const selectOption = useSessionStore((s) => s.selectOption);

  // Read audio failure state from audio store
  const audioEntry = useAudioStore((s) => s.cache[question.id]);
  const audioHasFailed = audioEntry?.hasFailed || !question.audio_url;

  const currentStatus = questionState?.status ?? "unanswered";
  const selectedOptionId = questionState?.selectedOptionId ?? null;
  const isReviewed = currentStatus === "correct" || currentStatus === "wrong";

  const handleOptionClick = (optionId: string) => {
    if (disabled || isReviewed || currentStatus === "pending") return;
    selectOption(question.id, optionId);
  };

  return (
    <div className="flex flex-col w-full space-y-6">
      {/* Validation Metadata Badge of the question and Flag Button */}
      <div className="flex justify-between items-center w-full px-1">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Dengar & Pilih
        </span>
        <div className="flex items-center gap-2">
          <ValidationBadge
            status={question.validation_status}
            confidence={question.ai_confidence}
          />
          <FlagContentButton questionId={question.id} />
        </div>
      </div>

      {/* Main Prompt Area */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[160px] shadow-sm relative overflow-visible">
        {/* Sasirangan decoration overlay effect */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl pointer-events-none" />

        {/* Audio Player */}
        <div className="z-10 py-2">
          <AudioPlayerMini
            audioId={question.id}
            audioUrl={question.audio_url}
            validationStatus={question.audio_validation_status}
            autoPlay={!isReviewed}
            size="lg"
          />
        </div>

        {/* Robust Fallback Text if Audio Fails or is missing */}
        {audioHasFailed && (
          <div className="mt-4 w-full text-center z-10 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40 rounded-full text-[11px] font-medium mb-3">
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Audio bermasalah, silakan baca teks:</span>
            </div>
            <p className="text-xl font-bold text-slate-800 dark:text-slate-150 tracking-wide font-sans">
              &quot;{question.prompt}&quot;
            </p>
          </div>
        )}
      </div>

      {/* Answer Options Container */}
      <div className="flex flex-col gap-3 pt-2">
        {question.answer_options.map((option, index) => {
          // Determine the correct visual state for this option button
          let optionState: "default" | "selected" | "correct" | "wrong" = "default";

          if (isReviewed) {
            if (option.is_correct) {
              optionState = "correct";
            } else if (selectedOptionId === option.id) {
              optionState = "wrong";
            }
          } else if (selectedOptionId === option.id) {
            optionState = "selected";
          }

          const buttonDisabled = disabled || isReviewed || currentStatus === "pending";

          return (
            <AnswerButton
              key={option.id}
              label={option.label}
              state={optionState}
              onClick={() => handleOptionClick(option.id)}
              disabled={buttonDisabled}
              index={index}
            />
          );
        })}
      </div>
    </div>
  );
}
