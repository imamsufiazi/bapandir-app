"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Sun, Moon, Volume2, Shield, HelpCircle, ChevronRight } from "lucide-react";
import { useUiStore } from "@/stores/uiStore";
import Card, { CardContent } from "@/components/ui/Card";

export default function SettingsPage() {
  const { theme, setTheme } = useUiStore();

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-[#1b1511]/40 pb-16 transition-colors duration-300">
      {/* Header */}
      <div className="sticky top-0 bg-white/80 dark:bg-[#1b1511]/80 backdrop-blur-md border-b border-gray-100 dark:border-amber-950/20 py-4 px-4 flex items-center gap-4 z-20">
        <Link
          href="/profile"
          className="p-2 hover:bg-gray-100 dark:hover:bg-amber-950/20 text-gray-500 dark:text-gray-400 rounded-full transition-colors active:scale-95 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 stroke-[2.25]" />
        </Link>
        <div>
          <h1 className="text-base font-black text-gray-900 dark:text-amber-50">Pengaturan</h1>
          <p className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
            Sesuaikan Preferensi Belajar
          </p>
        </div>
      </div>

      <div className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* TAMPILAN APLIKASI (THEME SELECTION) */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
            Tampilan Aplikasi
          </h3>

          <Card className="overflow-hidden">
            <CardContent className="p-4 space-y-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-medium">
                Pilih tema tampilan yang paling nyaman untuk mata Anda saat mempelajari bahasa
                Banjar.
              </p>

              <div className="grid grid-cols-2 gap-3">
                {/* Light Theme Option Card */}
                <button
                  type="button"
                  onClick={() => setTheme("light")}
                  className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
                    theme === "light"
                      ? "border-[#e5a93b] bg-amber-50/50 text-[#e5a93b] shadow-md shadow-amber-500/5"
                      : "border-gray-100 dark:border-amber-950/10 hover:border-gray-200 dark:hover:border-amber-900/20 text-gray-400 dark:text-gray-500"
                  }`}
                >
                  <div
                    className={`p-3 rounded-full mb-3 transition-colors ${
                      theme === "light"
                        ? "bg-amber-100/50 text-[#e5a93b]"
                        : "bg-gray-100 dark:bg-amber-950/20 text-gray-400"
                    }`}
                  >
                    <Sun className="w-6 h-6 stroke-[2]" />
                  </div>
                  <span className="text-xs font-black tracking-wide">Mode Siang</span>
                  <span className="text-[9px] font-bold opacity-75 mt-0.5">Layar Cerah</span>
                </button>

                {/* Dark Theme Option Card */}
                <button
                  type="button"
                  onClick={() => setTheme("dark")}
                  className={`flex flex-col items-center justify-center p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer ${
                    theme === "dark"
                      ? "border-[#f3c26d] bg-amber-950/20 text-[#f3c26d] shadow-md shadow-amber-950/5"
                      : "border-gray-100 dark:border-amber-950/10 hover:border-gray-200 dark:hover:border-amber-900/20 text-gray-400 dark:text-gray-500"
                  }`}
                >
                  <div
                    className={`p-3 rounded-full mb-3 transition-colors ${
                      theme === "dark"
                        ? "bg-amber-900/40 text-[#f3c26d]"
                        : "bg-gray-100 dark:bg-amber-950/20 text-gray-400"
                    }`}
                  >
                    <Moon className="w-6 h-6 stroke-[2]" />
                  </div>
                  <span className="text-xs font-black tracking-wide">Mode Malam</span>
                  <span className="text-[9px] font-bold opacity-75 mt-0.5">Layar Gelap</span>
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* EFEK SUARA & AUDIO */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
            Suara & Pelafalan
          </h3>

          <Card>
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-amber-950/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-50 dark:bg-amber-950/20 text-[#e5a93b] rounded-xl">
                    <Volume2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-amber-50">
                      Efek Suara
                    </h4>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">
                      Putar suara saat menjawab benar/salah
                    </p>
                  </div>
                </div>
                <div className="w-10 h-6 bg-emerald-500 dark:bg-emerald-600 rounded-full p-1 flex items-center justify-end shadow-inner cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                </div>
              </div>

              <div className="flex items-center justify-between p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-50 dark:bg-amber-950/20 text-[#e5a93b] rounded-xl">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-amber-50">
                      Pelafalan Otomatis
                    </h4>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">
                      Putar audio pelafalan otomatis saat soal muncul
                    </p>
                  </div>
                </div>
                <div className="w-10 h-6 bg-emerald-500 dark:bg-emerald-600 rounded-full p-1 flex items-center justify-end shadow-inner cursor-pointer">
                  <div className="w-4 h-4 bg-white rounded-full shadow-md" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* INFORMASI LAINNYA */}
        <div className="space-y-3">
          <h3 className="text-[11px] font-black text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
            Tentang Aplikasi
          </h3>

          <Card>
            <CardContent className="p-0">
              <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-amber-950/10 hover:bg-gray-50 dark:hover:bg-amber-950/5 cursor-pointer transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-amber-50 dark:bg-amber-950/20 text-[#e5a93b] rounded-xl">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-gray-800 dark:text-amber-50">
                      Kebijakan Privasi
                    </h4>
                    <p className="text-[10px] text-gray-400 dark:text-gray-500">
                      Lihat bagaimana data Anda dilindungi
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </div>

              <div className="flex items-center justify-between p-4 text-left">
                <div>
                  <h4 className="text-xs font-bold text-gray-800 dark:text-amber-50">
                    Bapandir v1.0.0 (MVP)
                  </h4>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500">
                    Bangga melestarikan bahasa Banjar
                  </p>
                </div>
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-md border border-amber-200/20">
                  MVP Rilis
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
