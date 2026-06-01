import { create } from "zustand";
import { persist } from "zustand/middleware";

// ─── Motivation option (from onboarding picker) ────────────────────────────────

/**
 * Motivation codes from the onboarding screen MotivationPicker.
 * Persisted to localStorage → synced to profiles.motivation on register.
 */
export type MotivationCode =
  | "travel"
  | "culture"
  | "family"
  | "language_lover"
  | "other";

export type ThemeMode = "light" | "dark";

// ─── Store interface ───────────────────────────────────────────────────────────

export interface UiStoreState {
  // ── Onboarding ────────────────────────────────────────────────────────────
  /**
   * Motivation selected in the onboarding MotivationPicker.
   * Stored locally until register completes, then written to profiles.motivation.
   */
  selectedMotivation: MotivationCode | null;

  // ── Session screen overlays ───────────────────────────────────────────────
  /**
   * True when the answer feedback modal (correct/wrong) is visible.
   * Controls whether the next question can be advanced to.
   */
  isFeedbackModalOpen: boolean;

  /**
   * True when the "out of hearts" sheet is visible.
   */
  isOutOfHeartsSheetOpen: boolean;

  /**
   * True when the "exit lesson confirmation" dialog is visible.
   */
  isExitConfirmOpen: boolean;

  // ── Global loading overlay ────────────────────────────────────────────────
  /**
   * When set, renders a full-screen loading overlay with this label.
   * Use sparingly — prefer skeleton loaders for page transitions.
   */
  globalLoadingLabel: string | null;

  // ─── Actions ────────────────────────────────────────────────────────────────

  /** Set the user's selected motivation from the onboarding picker. */
  setSelectedMotivation: (motivation: MotivationCode | null) => void;

  /** Open or close the answer feedback modal. */
  setFeedbackModalOpen: (open: boolean) => void;

  /** Open or close the out-of-hearts sheet. */
  setOutOfHeartsSheetOpen: (open: boolean) => void;

  /** Open or close the exit lesson confirmation dialog. */
  setExitConfirmOpen: (open: boolean) => void;

  /** Show a global loading overlay with a label, or hide it (pass null). */
  setGlobalLoading: (label: string | null) => void;

  /**
   * Reset all session-related UI overlays to closed.
   * Call on lesson screen unmount.
   */
  resetSessionOverlays: () => void;

  // ── Theme Management ──────────────────────────────────────────────────────
  /** The active theme mode: light (day) or dark (night). */
  theme: ThemeMode;

  /** Set the active theme mode. */
  setTheme: (theme: ThemeMode) => void;
}

// ─── Store implementation ──────────────────────────────────────────────────────
// `selectedMotivation` is persisted across page reloads via localStorage
// (so it survives the onboarding → register navigation).
// All other fields are ephemeral — not persisted.

export const useUiStore = create<UiStoreState>()(
  persist(
    (set) => ({
      selectedMotivation: null,
      isFeedbackModalOpen: false,
      isOutOfHeartsSheetOpen: false,
      isExitConfirmOpen: false,
      globalLoadingLabel: null,
      theme: "dark", // Sleek heritage dark theme by default

      // ── setSelectedMotivation ────────────────────────────────────────────
      setSelectedMotivation: (motivation) =>
        set({ selectedMotivation: motivation }),

      // ── setTheme ─────────────────────────────────────────────────────────
      setTheme: (theme) => set({ theme }),

      // ── setFeedbackModalOpen ─────────────────────────────────────────────
      setFeedbackModalOpen: (open) => set({ isFeedbackModalOpen: open }),

      // ── setOutOfHeartsSheetOpen ──────────────────────────────────────────
      setOutOfHeartsSheetOpen: (open) =>
        set({ isOutOfHeartsSheetOpen: open }),

      // ── setExitConfirmOpen ───────────────────────────────────────────────
      setExitConfirmOpen: (open) => set({ isExitConfirmOpen: open }),

      // ── setGlobalLoading ─────────────────────────────────────────────────
      setGlobalLoading: (label) => set({ globalLoadingLabel: label }),

      // ── resetSessionOverlays ─────────────────────────────────────────────
      resetSessionOverlays: () =>
        set({
          isFeedbackModalOpen: false,
          isOutOfHeartsSheetOpen: false,
          isExitConfirmOpen: false,
          globalLoadingLabel: null,
        }),
    }),
    {
      name: "bapandir-ui-store",
      // Only persist selectedMotivation and theme — ephemeral overlays reset on load
      partialize: (state) => ({
        selectedMotivation: state.selectedMotivation,
        theme: state.theme,
      }),
    }
  )
);
