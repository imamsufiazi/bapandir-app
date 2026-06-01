import { create } from "zustand";

// ─── Audio cache entry ─────────────────────────────────────────────────────────

export interface AudioCacheEntry {
  /**
   * Signed URL for the audio asset (from Supabase Storage).
   * This URL expires — it should be re-fetched if the session is stale.
   */
  signedUrl: string;
  /**
   * ISO timestamp when this entry was cached.
   * Used to detect stale entries (compare against signed URL TTL).
   */
  cachedAt: string;
  /** Whether the audio has been successfully loaded (canplaythrough fired). */
  isReady: boolean;
  /** Whether the audio failed to load. Triggers fallback text display. */
  hasFailed: boolean;
}

// ─── Store interface ───────────────────────────────────────────────────────────

export interface AudioStoreState {
  /**
   * Cache mapping audioId (from audio_assets table) to its entry.
   * Pre-populated from the LessonPayload signed URLs at session start.
   */
  cache: Record<string, AudioCacheEntry>;

  /**
   * ID of the audio asset currently playing (or last played).
   * Used to prevent multiple simultaneous playback.
   */
  playingAudioId: string | null;

  // ─── Actions ────────────────────────────────────────────────────────────────

  /**
   * Bulk-load audio entries from the lesson payload at session init.
   * Existing entries are preserved unless overwritten.
   *
   * @param entries - Array of { audioId, signedUrl } pairs from the server payload.
   */
  bulkSetUrls: (entries: { audioId: string; signedUrl: string }[]) => void;

  /**
   * Register a single signed URL for an audio asset.
   * If an entry already exists and is not failed/stale, this is a no-op.
   */
  setUrl: (audioId: string, signedUrl: string) => void;

  /**
   * Mark an audio asset as successfully loaded (canplaythrough or play resolved).
   */
  markReady: (audioId: string) => void;

  /**
   * Mark an audio asset as failed to load. UI should fall back to Banjar text.
   */
  markFailed: (audioId: string) => void;

  /**
   * Set the currently playing audio ID (for exclusive playback management).
   * Pass null to indicate nothing is playing.
   */
  setPlayingAudioId: (audioId: string | null) => void;

  /**
   * Returns the cache entry for a given audio ID, or undefined if not cached.
   */
  getEntry: (audioId: string) => AudioCacheEntry | undefined;

  /**
   * Clear all cached audio URLs. Call on session reset or logout.
   */
  clearCache: () => void;
}

// ─── Store implementation ──────────────────────────────────────────────────────

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  cache: {},
  playingAudioId: null,

  // ── bulkSetUrls ────────────────────────────────────────────────────────────
  bulkSetUrls: (entries) =>
    set((state) => {
      const now = new Date().toISOString();
      const updated = { ...state.cache };

      entries.forEach(({ audioId, signedUrl }) => {
        // Skip if already cached and not failed — avoid overwriting ready entries
        if (updated[audioId] && !updated[audioId].hasFailed) return;

        updated[audioId] = {
          signedUrl,
          cachedAt: now,
          isReady: false,
          hasFailed: false,
        };
      });

      return { cache: updated };
    }),

  // ── setUrl ─────────────────────────────────────────────────────────────────
  setUrl: (audioId, signedUrl) =>
    set((state) => {
      const existing = state.cache[audioId];
      // Don't overwrite a ready (successfully loaded) entry
      if (existing?.isReady) return {};

      return {
        cache: {
          ...state.cache,
          [audioId]: {
            signedUrl,
            cachedAt: new Date().toISOString(),
            isReady: false,
            hasFailed: false,
          },
        },
      };
    }),

  // ── markReady ──────────────────────────────────────────────────────────────
  markReady: (audioId) =>
    set((state) => {
      const existing = state.cache[audioId];
      if (!existing) return {};
      return {
        cache: {
          ...state.cache,
          [audioId]: { ...existing, isReady: true, hasFailed: false },
        },
      };
    }),

  // ── markFailed ─────────────────────────────────────────────────────────────
  markFailed: (audioId) =>
    set((state) => {
      const existing = state.cache[audioId];
      if (!existing) return {};
      return {
        cache: {
          ...state.cache,
          [audioId]: { ...existing, hasFailed: true, isReady: false },
        },
      };
    }),

  // ── setPlayingAudioId ──────────────────────────────────────────────────────
  setPlayingAudioId: (audioId) => set({ playingAudioId: audioId }),

  // ── getEntry ───────────────────────────────────────────────────────────────
  getEntry: (audioId) => get().cache[audioId],

  // ── clearCache ─────────────────────────────────────────────────────────────
  clearCache: () => set({ cache: {}, playingAudioId: null }),
}));
