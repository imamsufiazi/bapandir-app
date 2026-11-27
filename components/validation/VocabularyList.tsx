"use client";

import React, { useState, useMemo } from "react";
import { Search, RefreshCw, AlertCircle, BookOpen, SlidersHorizontal } from "lucide-react";
import { Vocabulary, ValidationStatus } from "@/types";
import { VocabCard } from "./VocabCard";
import Button from "../ui/Button";

interface VocabularyListProps {
  initialVocabs: (Vocabulary & {
    audio_url?: string | null;
    audio_validation_status?: ValidationStatus | null;
  })[];
}

type SortOption = "alphabetical" | "newest" | "most_used";
type DialectFilter = "all" | "hulu" | "kuala" | "unknown";
type StatusFilter = "all" | "human_validated" | "ai_generated" | "flagged";

export function VocabularyList({ initialVocabs }: VocabularyListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDialect, setSelectedDialect] = useState<DialectFilter>("all");
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("all");
  const [selectedSort, setSelectedSort] = useState<SortOption>("newest");
  const [showFilters, setShowFilters] = useState(false);

  // Compute total statistics
  const stats = useMemo(() => {
    const total = initialVocabs.length;
    const validated = initialVocabs.filter((v) => v.validation_status === "human_validated").length;
    const percentage = total > 0 ? Math.round((validated / total) * 100) : 0;
    return { total, validated, percentage };
  }, [initialVocabs]);

  // Handle resetting all filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedDialect("all");
    setSelectedStatus("all");
    setSelectedSort("newest");
  };

  // Filtered and sorted vocabulary list
  const filteredAndSortedVocabs = useMemo(() => {
    let result = [...initialVocabs];

    // 1. Search Query Filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase().trim();
      result = result.filter(
        (vocab) =>
          vocab.banjar.toLowerCase().includes(query) ||
          vocab.indonesian.toLowerCase().includes(query) ||
          (vocab.example_banjar && vocab.example_banjar.toLowerCase().includes(query)) ||
          (vocab.example_indonesian && vocab.example_indonesian.toLowerCase().includes(query)),
      );
    }

    // 2. Dialect Filter
    if (selectedDialect !== "all") {
      result = result.filter((vocab) => vocab.dialect === selectedDialect);
    }

    // 3. Validation Status Filter
    if (selectedStatus !== "all") {
      result = result.filter((vocab) => vocab.validation_status === selectedStatus);
    }

    // 4. Sorting
    result.sort((a, b) => {
      if (selectedSort === "alphabetical") {
        return a.banjar.localeCompare(b.banjar);
      }
      if (selectedSort === "most_used") {
        return (b.usage_count || 0) - (a.usage_count || 0);
      }
      // "newest" sort: newer records first
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    return result;
  }, [initialVocabs, searchQuery, selectedDialect, selectedStatus, selectedSort]);

  return (
    <div className="space-y-6">
      {/* Mini Stats Banner */}
      <div className="bg-gradient-to-r from-amber-500/10 to-teal-500/10 dark:from-amber-500/20 dark:to-teal-500/20 border border-amber-500/10 dark:border-amber-500/25 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-500 dark:bg-[#e5a93b] rounded-xl flex items-center justify-center text-white shadow-md">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-slate-800 dark:text-slate-200">
              Statistik Kamus
            </h4>
            <p className="text-[10px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 mt-0.5">
              {stats.total} kata diproduksi &bull; {stats.validated} kata terverifikasi
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-white/70 dark:bg-[#1a1411]/60 px-2.5 py-1 rounded-full border border-slate-100 dark:border-amber-950/20 shadow-sm text-[10px] font-black text-slate-700 dark:text-amber-200 whitespace-nowrap shrink-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>{stats.percentage}% Tervalidasi Penutur</span>
        </div>
      </div>

      {/* Control Bar: Search & Filter toggle */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search Input */}
        <div className="relative flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kata Banjar atau arti Indonesia..."
            className="w-full pl-11 pr-4 py-3 text-sm bg-white dark:bg-[#1a1411] border border-slate-200 dark:border-amber-950/25 rounded-2xl text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 dark:focus:border-[#e5a93b] transition-all placeholder-slate-400 dark:placeholder-slate-650"
            aria-label="Cari kosakata"
          />
        </div>

        {/* Filter Toggle Button */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-3 text-sm font-bold border rounded-2xl cursor-pointer active:scale-95 transition-all select-none touch-manipulation ${
              showFilters
                ? "bg-amber-500 border-amber-500 text-white shadow-md shadow-amber-500/10"
                : "bg-white dark:bg-[#1a1411] border-slate-200 dark:border-amber-950/25 text-slate-700 dark:text-amber-100 hover:bg-slate-50 dark:hover:bg-amber-950/10"
            }`}
            aria-expanded={showFilters}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>Penyaringan</span>
          </button>

          {/* Quick Clear if Filters Active */}
          {(selectedDialect !== "all" ||
            selectedStatus !== "all" ||
            searchQuery !== "" ||
            selectedSort !== "newest") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="p-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-350 border border-slate-200 dark:border-slate-700 rounded-2xl active:scale-95 transition-all cursor-pointer"
              title="Reset semua filter"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Expanded Filters Drawer */}
      {showFilters && (
        <div className="bg-slate-50/65 dark:bg-[#201914]/30 border border-slate-100 dark:border-amber-950/20 p-5 rounded-2xl gap-6 grid grid-cols-1 md:grid-cols-3 animate-in slide-in-from-top-2 duration-200">
          {/* Dialect filter group */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-amber-500/80 uppercase tracking-wider block">
              Dialek Bahasa
            </label>
            <div className="flex flex-col gap-2">
              {(["all", "hulu", "kuala", "unknown"] as DialectFilter[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDialect(d)}
                  className={`w-full text-center py-2.5 px-4 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-[0.98] select-none touch-manipulation border ${
                    selectedDialect === d
                      ? "bg-slate-800 text-white border-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500 font-extrabold shadow-sm"
                      : "bg-white dark:bg-[#1a1411] text-slate-650 dark:text-slate-350 border-slate-150 dark:border-amber-950/15 hover:bg-slate-50 dark:hover:bg-amber-950/10"
                  }`}
                >
                  {d === "all"
                    ? "Semua"
                    : d === "hulu"
                      ? "Dialek Hulu"
                      : d === "kuala"
                        ? "Dialek Kuala"
                        : "Dialek Umum"}
                </button>
              ))}
            </div>
          </div>

          {/* Validation Status filter group */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-amber-500/80 uppercase tracking-wider block">
              Status Validasi
            </label>
            <div className="flex flex-col gap-2">
              {(["all", "human_validated", "ai_generated", "flagged"] as StatusFilter[]).map(
                (s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedStatus(s)}
                    className={`w-full text-center py-2.5 px-4 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-[0.98] select-none touch-manipulation border ${
                      selectedStatus === s
                        ? "bg-slate-800 text-white border-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500 font-extrabold shadow-sm"
                        : "bg-white dark:bg-[#1a1411] text-slate-650 dark:text-slate-350 border-slate-150 dark:border-amber-950/15 hover:bg-slate-50 dark:hover:bg-amber-950/10"
                    }`}
                  >
                    {s === "all"
                      ? "Semua"
                      : s === "human_validated"
                        ? "Tervalidasi"
                        : s === "ai_generated"
                          ? "Belum Ditinjau"
                          : "Dilaporkan"}
                  </button>
                ),
              )}
            </div>
          </div>

          {/* Sorting filter group */}
          <div className="space-y-2.5">
            <label className="text-xs font-extrabold text-slate-500 dark:text-amber-500/80 uppercase tracking-wider block">
              Urutkan Berdasarkan
            </label>
            <div className="flex flex-col gap-2">
              {(["newest", "alphabetical", "most_used"] as SortOption[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSelectedSort(s)}
                  className={`w-full text-center py-2.5 px-4 text-xs font-bold rounded-xl cursor-pointer transition-all active:scale-[0.98] select-none touch-manipulation border ${
                    selectedSort === s
                      ? "bg-slate-800 text-white border-slate-800 dark:bg-amber-500 dark:text-slate-950 dark:border-amber-500 font-extrabold shadow-sm"
                      : "bg-white dark:bg-[#1a1411] text-slate-650 dark:text-slate-350 border-slate-150 dark:border-amber-950/15 hover:bg-slate-50 dark:hover:bg-amber-950/10"
                  }`}
                >
                  {s === "newest"
                    ? "Terbaru"
                    : s === "alphabetical"
                      ? "Abjad A-Z"
                      : "Paling Sering Digunakan"}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Vocabulary List Grid */}
      {filteredAndSortedVocabs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAndSortedVocabs.map((vocab) => (
            <VocabCard key={vocab.id} vocab={vocab} />
          ))}
        </div>
      ) : (
        /* Elegantly styled Empty State */
        <div className="bg-white dark:bg-[#1a1411] border border-slate-100 dark:border-amber-950/20 rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 shadow-sm">
          <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/15 text-rose-500 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-150">
              Kosakata Tidak Ditemukan
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-normal max-w-xs mx-auto">
              Tidak ada kata Banjar atau arti Indonesia yang cocok dengan kriteria filter Anda saat
              ini.
            </p>
          </div>
          <div className="pt-2">
            <Button variant="outline" size="sm" onClick={handleResetFilters}>
              Reset Semua Filter
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
