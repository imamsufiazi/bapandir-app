import { useState, useEffect } from "react";
import { useSessionStore } from "@/stores/sessionStore";
import { MascotState } from "@/components/character";

/**
 * Hook for managing mascot animation states during a learning session.
 * Listens to active question status and overall session progress to return
 * the appropriate MascotState (idle, welcome, thinking, happy, encourage, celebrate).
 */
export const useMascotState = () => {
  const activeQuestion = useSessionStore((s) => s.getActiveQuestion());
  const activeIndex = useSessionStore((s) => s.activeIndex);
  const status = useSessionStore((s) => s.status);

  const questionStates = useSessionStore((s) => s.questionStates);

  // Safely extract active question state from store
  const questionState = activeQuestion ? questionStates[activeQuestion.id] : null;
  const questionStatus = questionState?.status ?? "unanswered";
  const selectedOptionId = questionState?.selectedOptionId ?? null;
  const answerText = questionState?.answerText ?? null;

  const [state, setState] = useState<MascotState>("idle");

  useEffect(() => {
    // 1. If session is completed, celebrate!
    if (status === "completed") {
      setState("celebrate");
      return;
    }

    // 2. If out of hearts, show encourage state to motivate
    if (status === "out_of_hearts" || status === "error") {
      setState("encourage");
      return;
    }

    // 3. Check current question status
    if (questionStatus === "correct") {
      setState("happy");
    } else if (questionStatus === "wrong") {
      setState("encourage");
    } else if (questionStatus === "pending") {
      setState("thinking");
    } else if (selectedOptionId !== null || answerText !== null) {
      // User has interacted/selected but not checked yet
      setState("thinking");
    } else if (activeIndex === 0) {
      // Greet the user on the very first question
      setState("welcome");
    } else {
      // Reset back to idle for subsequent questions
      setState("idle");
    }
  }, [status, questionStatus, selectedOptionId, answerText, activeIndex]);

  return { state };
};
