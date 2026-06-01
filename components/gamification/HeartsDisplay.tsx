"use client";

import React, { useEffect, useState, useRef } from "react";
import { Heart as HeartIcon, Loader2 } from "lucide-react";
import { useUserProgressStore } from "@/stores/userProgressStore";
import { syncHearts } from "@/lib/actions/lesson";

interface HeartsDisplayProps {
  showRefillTimer?: boolean;
  className?: string;
}

export default function HeartsDisplay({
  showRefillTimer = true,
  className = "",
}: HeartsDisplayProps) {
  const heartsData = useUserProgressStore((state) => state.hearts);
  const [secondsRemaining, setSecondsRemaining] = useState<number | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const currentHearts = heartsData?.current_hearts ?? 5;
  const maxHearts = heartsData?.max_hearts ?? 5;

  // Helper to format seconds to MM:SS
  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${remainingSecs.toString().padStart(2, "0")}`;
  };

  // Sync state with server
  const handleSync = async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      const refreshed = await syncHearts();
      
      // Update Zustand store authoritatively
      useUserProgressStore.setState((state) => {
        if (!state.hearts) return {};
        return {
          hearts: {
            ...state.hearts,
            current_hearts: refreshed.currentHearts,
            max_hearts: refreshed.maxHearts,
          },
        };
      });

      if (refreshed.currentHearts < refreshed.maxHearts) {
        setSecondsRemaining(refreshed.secondsUntilNextRefill);
      } else {
        setSecondsRemaining(null);
      }
    } catch (err) {
      console.error("Gagal sinkronisasi hearts:", err);
    } finally {
      setIsSyncing(false);
    }
  };

  // Initial fetch and resync if hearts change or are not full
  useEffect(() => {
    if (currentHearts < maxHearts) {
      handleSync();
    } else {
      setSecondsRemaining(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentHearts, maxHearts]);

  // Countdown timer logic
  useEffect(() => {
    if (secondsRemaining === null || secondsRemaining <= 0) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev === null || prev <= 1) {
          // Time is up, sync with server to refill and get new time
          if (timerRef.current) clearInterval(timerRef.current);
          handleSync();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsRemaining]);

  // Visibility Change listener (tab wake-up sync)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && currentHearts < maxHearts) {
        handleSync();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentHearts, maxHearts]);

  if (!heartsData) {
    return (
      <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-amber-950/20 text-gray-400">
        <HeartIcon className="w-5 h-5 fill-current text-gray-300" />
        <span className="w-4 h-4 rounded bg-gray-200 dark:bg-amber-950/40 animate-pulse" />
      </div>
    );
  }

  const isLowHearts = currentHearts <= 1;

  return (
    <div
      className={`flex items-center gap-2 select-none font-bold ${className}`}
      aria-label={`Nyawa: ${currentHearts} dari ${maxHearts}`}
    >
      {/* Heart Capsule Button/Badge */}
      <div
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all duration-300 ${
          isLowHearts
            ? "bg-[#ff4b4b]/10 text-[#ff4b4b] border border-[#ff4b4b]/20 shadow-[0_2px_8px_rgba(255,75,75,0.15)] animate-pulse"
            : "bg-white dark:bg-[#1b1511] text-[#ff4b4b] border border-gray-100 dark:border-amber-950/20 shadow-[0_2px_6px_rgba(0,0,0,0.02)]"
        }`}
      >
        <HeartIcon
          className={`w-5 h-5 fill-current transition-transform duration-300 ${
            isLowHearts ? "scale-110 animate-bounce" : "hover:scale-110 active:scale-95"
          }`}
        />
        <span className="text-sm font-black tracking-wide">
          {currentHearts}
        </span>

        {isSyncing && (
          <Loader2 className="w-3 h-3 animate-spin text-[#ff4b4b]/60 ml-0.5" />
        )}
      </div>

      {/* Countdown Refill Timer pill */}
      {showRefillTimer && currentHearts < maxHearts && secondsRemaining !== null && (
        <span className="text-[11px] font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-amber-950/20 px-2 py-1 rounded-full border border-gray-100/50 dark:border-amber-950/10 font-mono tracking-tight shadow-sm">
          {formatTime(secondsRemaining)}
        </span>
      )}
    </div>
  );
}
