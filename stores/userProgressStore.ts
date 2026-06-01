import { create } from "zustand";
import type { Profile, UserXp, Streak, Heart } from "@/types";
import type { CompleteLessonResult } from "@/lib/actions/lesson";

// ─── Store interface ───────────────────────────────────────────────────────────

export interface UserProgressState {
  profile: Profile | null;
  xp: UserXp | null;
  streak: Streak | null;
  hearts: Heart | null;
  isLoading: boolean;
  error: string | null;

  // ─── Actions ────────────────────────────────────────────────────────────────

  /**
   * Hydrate all progress fields at once — called from (app)/layout.tsx Server
   * Component after fetching user data server-side.
   */
  setProgress: (data: {
    profile: Profile;
    xp: UserXp;
    streak: Streak;
    hearts: Heart;
  }) => void;

  /**
   * Optimistically update XP total.
   * MUST be reconciled with reconcileFromServer after server response.
   */
  updateXp: (amount: number) => void;

  /**
   * Authoritatively set the current hearts count.
   * Call with the value returned by submitAnswer.heartsLeft.
   */
  updateHearts: (hearts: number) => void;

  /**
   * Authoritatively set the current streak count.
   * Call with the value returned by completeLesson.newStreak.
   */
  updateStreak: (streak: number) => void;

  /**
   * Reconcile the userProgressStore with the authoritative server result from
   * completeLesson. This is the single place where XP, streak, and hearts are
   * atomically updated from a server response.
   *
   * - XP total_xp is incremented by result.xpGained
   * - Streak current_streak is set to result.newStreak
   * - Hearts is left unchanged here (already updated per-answer via updateHearts)
   */
  reconcileFromServer: (result: CompleteLessonResult) => void;

  /** Set loading flag — e.g., during initial server fetch in layout. */
  setLoading: (loading: boolean) => void;

  /** Set error message — e.g., if server fetch fails in layout. */
  setError: (message: string | null) => void;

  /** Clear all progress — call on logout. */
  clearProgress: () => void;
}

// ─── Store implementation ──────────────────────────────────────────────────────

export const useUserProgressStore = create<UserProgressState>((set) => ({
  profile: null,
  xp: null,
  streak: null,
  hearts: null,
  isLoading: false,
  error: null,

  // ── setProgress ────────────────────────────────────────────────────────────
  setProgress: (data) =>
    set({
      profile: data.profile,
      xp: data.xp,
      streak: data.streak,
      hearts: data.hearts,
      isLoading: false,
      error: null,
    }),

  // ── updateXp ───────────────────────────────────────────────────────────────
  updateXp: (amount) =>
    set((state) => {
      if (!state.xp) return {};
      return {
        xp: {
          ...state.xp,
          total_xp: state.xp.total_xp + amount,
        },
      };
    }),

  // ── updateHearts ───────────────────────────────────────────────────────────
  updateHearts: (hearts) =>
    set((state) => {
      if (!state.hearts) return {};
      return {
        hearts: {
          ...state.hearts,
          current_hearts: hearts,
        },
      };
    }),

  // ── updateStreak ───────────────────────────────────────────────────────────
  updateStreak: (streak) =>
    set((state) => {
      if (!state.streak) return {};
      return {
        streak: {
          ...state.streak,
          current_streak: streak,
        },
      };
    }),

  // ── reconcileFromServer ────────────────────────────────────────────────────
  // Source of truth after completeLesson resolves. XP and streak are updated
  // authoritatively. Hearts are not touched here — they were updated
  // incrementally per-answer via updateHearts(submitAnswer.heartsLeft).
  reconcileFromServer: (result) =>
    set((state) => {
      const xpUpdate = state.xp
        ? {
            xp: {
              ...state.xp,
              total_xp: state.xp.total_xp + result.xpGained,
            },
          }
        : {};

      const streakUpdate = state.streak
        ? {
            streak: {
              ...state.streak,
              current_streak: result.newStreak,
            },
          }
        : {};

      return { ...xpUpdate, ...streakUpdate };
    }),

  // ── setLoading ─────────────────────────────────────────────────────────────
  setLoading: (loading) => set({ isLoading: loading }),

  // ── setError ───────────────────────────────────────────────────────────────
  setError: (message) => set({ error: message }),

  // ── clearProgress ──────────────────────────────────────────────────────────
  clearProgress: () =>
    set({
      profile: null,
      xp: null,
      streak: null,
      hearts: null,
      isLoading: false,
      error: null,
    }),
}));
