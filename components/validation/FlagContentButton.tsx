"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Flag, AlertCircle } from "lucide-react";
import { flagContent } from "@/lib/actions/lesson";

interface FlagContentButtonProps {
  vocabId?: string;
  questionId?: string;
  onFlagSubmitted?: () => void;
  showText?: boolean;
}

export default function FlagContentButton({
  vocabId,
  questionId,
  onFlagSubmitted,
  showText = true,
}: FlagContentButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reason, setReason] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    return () => setMounted(false);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    if (!vocabId && !questionId) {
      setErrorMessage("ID konten tidak valid.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const result = await flagContent({
        vocabId,
        questionId,
        reason: reason.trim(),
      });

      if (result.success) {
        setIsSuccess(true);
        if (onFlagSubmitted) onFlagSubmitted();

        setTimeout(() => {
          setIsOpen(false);
          setIsSuccess(false);
          setReason("");
        }, 1500);
      }
    } catch (error) {
      console.error("Gagal mengirim laporan:", error);
      const errMsg =
        error instanceof Error ? error.message : "Gagal mengirim laporan. Silakan coba lagi.";
      setErrorMessage(errMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const buttonClass = showText
    ? "flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-sasirangan-red hover:bg-red-50 dark:hover:bg-red-950/20 border border-gray-200 dark:border-amber-950/20 rounded-full transition-all duration-200 active:scale-95 shadow-sm hover:shadow cursor-pointer select-none"
    : "flex items-center justify-center p-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 hover:text-sasirangan-red hover:bg-red-50 dark:hover:bg-red-950/20 border border-gray-200 dark:border-amber-950/20 rounded-full transition-all duration-200 active:scale-95 shadow-sm hover:shadow w-7.5 h-7.5 sm:w-8 sm:h-8 shrink-0 cursor-pointer select-none";

  return (
    <div className="relative inline-block shrink-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={buttonClass}
        title="Laporkan kesalahan konten"
      >
        <Flag className="w-3.5 h-3.5 shrink-0" />
        {showText && <span>Laporkan</span>}
      </button>

      {mounted && isOpen && typeof document !== "undefined"
        ? createPortal(
            <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
              {/* Modal Backdrop overlay click to close */}
              <div className="absolute inset-0 cursor-default" onClick={() => setIsOpen(false)} />

              {/* Modal Content Card */}
              <div
                className="relative w-full max-w-[320px] p-5 bg-white dark:bg-[#1a1411] border border-gray-100 dark:border-amber-950/30 rounded-2xl shadow-2xl z-10 animate-in zoom-in-95 duration-200 text-left"
                onClick={(e) => e.stopPropagation()}
              >
                {isSuccess ? (
                  <div className="text-center py-4">
                    <div className="w-10 h-10 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-2">
                      <AlertCircle className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-gray-800 dark:text-amber-100">
                      Laporan Terkirim
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                      Terima kasih atas kontribusi Anda memperbaiki akurasi Bapandir!
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-800 dark:text-amber-100 flex items-center gap-1.5">
                      <Flag className="w-3.5 h-3.5 text-sasirangan-red" />
                      <span>Laporkan Kesalahan Konten</span>
                    </h4>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-normal">
                      Bantu penutur asli memverifikasi konten ini dengan menjelaskan bagian yang
                      keliru (contoh: dialek, ejaan, atau pilihan kata).
                    </p>
                    {errorMessage && (
                      <div className="flex items-center gap-1.5 p-2.5 bg-red-50 dark:bg-red-950/20 text-sasirangan-red border border-red-150 dark:border-red-900/30 rounded-xl text-[10px] font-semibold leading-normal">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{errorMessage}</span>
                      </div>
                    )}
                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      placeholder="Jelaskan kesalahan atau saran perbaikan..."
                      disabled={isSubmitting}
                      className="w-full p-2.5 text-xs border border-gray-200 dark:border-amber-950/20 rounded-xl bg-gray-50 dark:bg-[#201914] text-gray-800 dark:text-amber-100 focus:outline-none focus:ring-1 focus:ring-[#e5a93b] focus:border-[#e5a93b] placeholder-gray-400 dark:placeholder-gray-600 resize-none h-20"
                      required
                    />
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        disabled={isSubmitting}
                        className="px-2.5 py-1.5 text-[10px] font-semibold text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-amber-950/10 rounded-lg cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !reason.trim()}
                        className="px-3 py-1.5 text-[10px] font-semibold bg-sasirangan-red text-white hover:bg-sasirangan-red-dark disabled:opacity-50 rounded-lg flex items-center gap-1 shadow cursor-pointer"
                      >
                        {isSubmitting ? "Mengirim..." : "Kirim Laporan"}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
