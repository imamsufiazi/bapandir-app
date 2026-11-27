"use client";

import React from "react";
import { QuestionWithPayload } from "@/lib/actions/lesson";
import { ListenChooseQuestion } from "./ListenChooseQuestion";
import { AnswerButton } from "./AnswerButton";
import { AudioPlayerMini } from "./AudioPlayerMini";
import { ValidationBadge, FlagContentButton } from "../validation";
import { useSessionStore } from "@/stores/sessionStore";

interface QuestionRendererProps {
  question: QuestionWithPayload;
  disabled?: boolean;
}

// Inline sub-component for Multiple Choice questions to keep lesson modules cohesive
function MultipleChoiceQuestion({
  question,
  disabled = false,
}: {
  question: QuestionWithPayload;
  disabled?: boolean;
}) {
  const questionState = useSessionStore((s) => s.questionStates[question.id]);
  const selectOption = useSessionStore((s) => s.selectOption);

  const currentStatus = questionState?.status ?? "unanswered";
  const selectedOptionId = questionState?.selectedOptionId ?? null;
  const isReviewed = currentStatus === "correct" || currentStatus === "wrong";

  const handleOptionClick = (optionId: string) => {
    if (disabled || isReviewed || currentStatus === "pending") return;
    selectOption(question.id, optionId);
  };

  return (
    <div className="flex flex-col w-full space-y-6">
      {/* Question type, validation status and Flag Button */}
      <div className="flex justify-between items-center w-full px-1">
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Pilihan Ganda
        </span>
        <div className="flex items-center gap-2">
          <ValidationBadge
            status={question.validation_status}
            confidence={question.ai_confidence}
          />
          <FlagContentButton questionId={question.id} />
        </div>
      </div>

      {/* Question Prompt with optional audio play support */}
      <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-center min-h-[140px] shadow-sm relative overflow-visible gap-3">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl pointer-events-none" />

        {question.audio_url && (
          <div className="z-10 py-1">
            <AudioPlayerMini
              audioId={question.id}
              audioUrl={question.audio_url}
              validationStatus={question.audio_validation_status}
              autoPlay={!isReviewed}
              size="sm"
            />
          </div>
        )}

        <p className="text-lg md:text-xl font-bold text-slate-800 dark:text-slate-150 leading-relaxed font-sans text-center z-10">
          {question.prompt}
        </p>
      </div>

      {/* Answer Buttons list */}
      <div className="flex flex-col gap-3 pt-2">
        {question.answer_options.map((option, index) => {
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

export function QuestionRenderer({ question, disabled = false }: QuestionRendererProps) {
  switch (question.type) {
    case "listen_choose":
      return <ListenChooseQuestion question={question} disabled={disabled} />;
    case "multiple_choice":
      return <MultipleChoiceQuestion question={question} disabled={disabled} />;
    default:
      // Fallback for unsupported or future question types
      return (
        <div className="p-6 bg-rose-50 dark:bg-rose-950/20 text-rose-600 dark:text-rose-450 border border-rose-100 dark:border-rose-900/40 rounded-2xl text-center space-y-2">
          <p className="font-semibold text-sm">Tipe soal tidak didukung</p>
          <p className="text-xs opacity-80">
            Tipe soal &quot;{question.type}&quot; belum diimplementasi pada versi ini.
          </p>
        </div>
      );
  }
}
