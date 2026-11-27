"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, Loader2, AlertCircle, Pause, Zap } from "lucide-react";
import { useAudioStore } from "@/stores/audioStore";
import { ValidationStatus } from "@/types";

interface AudioPlayerMiniProps {
  audioId: string;
  audioUrl: string | null;
  validationStatus: ValidationStatus | null;
  autoPlay?: boolean;
  size?: "sm" | "lg";
}

export function AudioPlayerMini({
  audioId,
  audioUrl,
  validationStatus,
  autoPlay = true,
  size = "lg",
}: AudioPlayerMiniProps) {
  const { playingAudioId, setPlayingAudioId, markReady, markFailed } = useAudioStore();
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);
  const [showValidationTooltip, setShowValidationTooltip] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync state with global playing audio ID
  useEffect(() => {
    if (playingAudioId !== audioId && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    }
  }, [playingAudioId, audioId, isPlaying]);

  useEffect(() => {
    if (!audioUrl) {
      setError(true);
      markFailed(audioId);
      return;
    }

    setError(false);
    setIsLoading(true);

    const audio = new Audio(audioUrl);
    audioRef.current = audio;

    // Load handlers
    const handleCanPlay = () => {
      setIsLoading(false);
      markReady(audioId);

      // AutoPlay once ready
      if (autoPlay) {
        attemptPlay();
      }
    };

    const handleError = (e: ErrorEvent) => {
      console.error(`⚠️ Audio load error for ID ${audioId}:`, e);
      setIsLoading(false);
      setError(true);
      markFailed(audioId);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setPlayingAudioId(null);
    };

    audio.addEventListener("canplaythrough", handleCanPlay);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    audio.addEventListener("error", handleError as any);
    audio.addEventListener("ended", handleEnded);

    // Initial load
    audio.load();

    return () => {
      audio.pause();
      audio.removeEventListener("canplaythrough", handleCanPlay);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      audio.removeEventListener("error", handleError as any);
      audio.removeEventListener("ended", handleEnded);
      audioRef.current = null;
      if (playingAudioId === audioId) {
        setPlayingAudioId(null);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [audioUrl, audioId]);

  const attemptPlay = async () => {
    if (!audioRef.current || error) return;

    try {
      setIsLoading(true);
      setPlayingAudioId(audioId);

      await audioRef.current.play();
      setIsPlaying(true);
      setIsLoading(false);
    } catch (err) {
      console.warn("⚠️ Audio autoplay blocked by browser policy or interrupted:", err);
      setIsLoading(false);
      setIsPlaying(false);
      setPlayingAudioId(null);
    }
  };

  const handlePlayToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isLoading) return;

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
      setPlayingAudioId(null);
    } else {
      attemptPlay();
    }
  };

  // Determine styles and sizes
  const isLarge = size === "lg";
  const buttonSize = isLarge ? "w-20 h-20" : "w-12 h-12";
  const iconSizeClass = isLarge ? "w-8 h-8" : "w-5 h-5";

  let buttonColorClass = "bg-amber-500 hover:bg-amber-600 text-white shadow-lg active:scale-95";
  let content = <Volume2 className={iconSizeClass} />;

  if (isLoading) {
    buttonColorClass = "bg-amber-100 dark:bg-amber-950 text-amber-500 cursor-wait";
    content = <Loader2 className={`${iconSizeClass} animate-spin`} />;
  } else if (isPlaying) {
    buttonColorClass = "bg-amber-600 hover:bg-amber-700 text-white shadow-inner animate-pulse";
    content = <Pause className={iconSizeClass} />;
  } else if (error) {
    buttonColorClass =
      "bg-rose-100 text-rose-500 border border-rose-200 dark:bg-rose-950/30 dark:border-rose-900/50 cursor-not-allowed";
    content = <AlertCircle className={iconSizeClass} />;
  }

  const isAiGenerated = validationStatus === "ai_generated";

  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="relative">
        <button
          type="button"
          onClick={handlePlayToggle}
          disabled={error || isLoading}
          className={`rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer ${buttonColorClass} ${buttonSize}`}
          aria-label={isPlaying ? "Jeda suara pelafalan" : "Putar suara pelafalan"}
        >
          {content}
        </button>

        {/* AI-Generated Voice Warning Indicator */}
        {isAiGenerated && !error && (
          <div className="absolute -bottom-1 -right-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowValidationTooltip(!showValidationTooltip);
              }}
              onMouseEnter={() => setShowValidationTooltip(true)}
              onMouseLeave={() => setShowValidationTooltip(false)}
              className="bg-amber-100 dark:bg-amber-900 text-amber-600 dark:text-amber-300 border border-amber-300 dark:border-amber-700 p-1.5 rounded-full shadow-md active:scale-90 hover:bg-amber-200 transition-colors cursor-pointer"
              aria-label="Informasi Pelafalan AI"
            >
              <Zap className="w-3.5 h-3.5 fill-amber-500 stroke-amber-500 animate-pulse" />
            </button>

            {/* Validation Tooltip */}
            {showValidationTooltip && (
              <div
                className="absolute z-20 bottom-full right-[-8px] sm:right-0 mb-3 w-48 p-2 text-[10px] text-white bg-slate-900/95 dark:bg-slate-800 border border-slate-700/50 rounded-lg shadow-xl animate-in fade-in slide-in-from-bottom-1 duration-150 backdrop-blur-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <p className="font-semibold text-amber-400 border-b border-slate-700 pb-1 mb-1 flex items-center gap-1">
                    <Zap className="w-3 h-3 fill-amber-400 stroke-amber-400" /> Pelafalan AI (TTS)
                  </p>
                  <p className="leading-relaxed text-slate-300">
                    Audio ini diproduksi oleh kecerdasan buatan (TTS AI) dan belum divalidasi oleh
                    penutur asli.
                  </p>
                  {/* Tooltip Arrow */}
                  <div
                    className="absolute top-full right-3 w-2 h-2 bg-slate-900/95 dark:bg-slate-800 border-b border-r border-slate-700/50 rotate-45"
                    style={{ marginTop: "-4px" }}
                  />
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Accessible Help Text */}
      {isLarge && (
        <span className="text-xs text-slate-400 dark:text-slate-500 font-medium tracking-wide">
          {error
            ? "Gagal memuat audio"
            : isLoading
              ? "Memuat audio..."
              : isPlaying
                ? "Memutar..."
                : "Ketuk untuk mendengar pelafalan"}
        </span>
      )}
    </div>
  );
}
