"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Compass, ShieldCheck, Sparkles, ArrowRight } from "lucide-react";
import Button from "@/components/ui/Button";

interface OnboardingSlide {
  title: string;
  description: string;
  badgeText: string;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  bgColorLight: string;
  graphic: React.ReactNode;
}

const slides: OnboardingSlide[] = [
  {
    badgeText: "🚀 Gamifikasi Seru",
    title: "Belajar Bahasa Banjar Lebih Menyenangkan",
    description:
      "Selesaikan peta level bertema Kalsel, kumpulkan XP, pertahankan Streak harian, dan jaga Heart Anda agar tetap penuh!",
    icon: Compass,
    accentColor: "text-sasirangan-yellow",
    bgColorLight: "bg-sasirangan-yellow-light/20 dark:bg-sasirangan-yellow-light/5",
    graphic: (
      <div className="relative w-full h-32 flex items-center justify-center overflow-hidden">
        {/* River floating level paths */}
        <div className="absolute inset-x-4 h-2 bg-gradient-to-r from-sasirangan-blue/20 via-sasirangan-blue to-sasirangan-blue/20 bottom-8 rounded-full" />
        <div className="flex gap-4 z-10">
          <div className="w-10 h-10 rounded-full bg-sasirangan-green text-white flex items-center justify-center font-extrabold shadow-md border-b-4 border-sasirangan-green-dark">
            ✓
          </div>
          <div className="w-12 h-12 rounded-full bg-sasirangan-yellow text-white flex items-center justify-center font-extrabold shadow-lg border-b-4 border-sasirangan-yellow-dark animate-bounce">
            1
          </div>
          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-amber-950/20 text-gray-400 dark:text-gray-600 flex items-center justify-center font-extrabold border-2 border-dashed border-gray-300 dark:border-amber-950/40">
            2
          </div>
        </div>
      </div>
    ),
  },
  {
    badgeText: "🛡️ Transparansi Penuh",
    title: "Teknologi AI yang Jujur dan Terbuka",
    description:
      "Banjar adalah low-resource language. Kami menggunakan AI cerdas, namun selalu menampilkan status validasi konten secara jujur di setiap halaman.",
    icon: ShieldCheck,
    accentColor: "text-sasirangan-green",
    bgColorLight: "bg-sasirangan-green-light/20 dark:bg-sasirangan-green-light/5",
    graphic: (
      <div className="relative w-full h-32 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2 p-3 bg-white dark:bg-[#1b1511] border-2 border-gray-150 dark:border-amber-950/20 rounded-2xl shadow-md max-w-[240px]">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sasirangan-yellow-light text-sasirangan-yellow-dark dark:bg-sasirangan-yellow-light/10 font-bold text-[10px]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI GENERATED</span>
          </div>
          <span className="text-xs font-semibold text-gray-700 dark:text-amber-100">
            “Pian handak kemana?”
          </span>
          <span className="text-[10px] text-gray-400">Akurasi AI: 96%</span>
        </div>
      </div>
    ),
  },
  {
    badgeText: "🎨 Maskot Kultural",
    title: "Ditemani Tuntung & Galuh yang Ramah",
    description:
      "Belajar tidak pernah kesepian! Maskot interaktif berbudaya Banjar akan selalu setia menyemangati dan menemani setiap langkah Anda.",
    icon: Sparkles,
    accentColor: "text-sasirangan-purple",
    bgColorLight: "bg-sasirangan-purple-light/20 dark:bg-sasirangan-purple-light/5",
    graphic: (
      <div className="relative w-full h-32 flex items-center justify-center">
        <div className="w-20 h-20 bg-gradient-to-tr from-sasirangan-purple-light to-sasirangan-purple/30 rounded-3xl flex items-center justify-center shadow-inner animate-pulse">
          <Sparkles className="w-10 h-10 text-sasirangan-purple" />
        </div>
      </div>
    ),
  },
];

interface OnboardingCarouselProps {
  onComplete: () => void;
}

export default function OnboardingCarousel({ onComplete }: OnboardingCarouselProps) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide((prev) => prev + 1);
    } else {
      onComplete();
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const activeSlide = slides[currentSlide];
  const IconComponent = activeSlide.icon;

  return (
    <div className="w-full flex flex-col h-full justify-between gap-6">
      {/* Skip Button at Top Right */}
      <div className="flex justify-end px-1">
        {currentSlide < slides.length - 1 && (
          <button
            onClick={handleSkip}
            className="text-xs font-bold text-gray-400 hover:text-gray-600 dark:hover:text-amber-200 transition-colors uppercase tracking-wider p-2 min-h-[44px] shrink-0 touch-manipulation"
          >
            Lewati
          </button>
        )}
      </div>

      {/* Main Slide Carousel Area */}
      <div className="flex-1 flex flex-col justify-center items-center text-center px-2">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="flex flex-col items-center w-full"
          >
            {/* Mascot / Feature Badge */}
            <div
              className={`px-3.5 py-1.5 rounded-full font-bold text-[11px] uppercase tracking-wider ${activeSlide.bgColorLight} ${activeSlide.accentColor} mb-6 flex items-center gap-1.5`}
            >
              <IconComponent className="w-4 h-4" />
              <span>{activeSlide.badgeText}</span>
            </div>

            {/* Illustration Graphic Area */}
            <div className="w-full mb-8 flex justify-center">{activeSlide.graphic}</div>

            {/* Slide Title */}
            <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 dark:text-amber-50 leading-tight px-3 mb-3.5">
              {activeSlide.title}
            </h2>

            {/* Slide Description */}
            <p className="text-sm text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed px-4">
              {activeSlide.description}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Control Bar */}
      <div className="flex flex-col gap-6 w-full items-center px-1 pb-4">
        {/* Dot Indicators */}
        <div className="flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentSlide(index)}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? "w-7 bg-[#e5a93b] shadow-sm"
                  : "w-2.5 bg-gray-200 dark:bg-amber-950/20"
              }`}
              aria-label={`Pindah ke slide ${index + 1}`}
            />
          ))}
        </div>

        {/* CTA Button */}
        <Button
          onClick={handleNext}
          rightIcon={
            currentSlide === slides.length - 1 ? undefined : <ArrowRight className="w-4 h-4" />
          }
          className="w-full"
          size="lg"
        >
          {currentSlide === slides.length - 1 ? "Mulai Memilih Alasan" : "Selanjutnya"}
        </Button>
      </div>
    </div>
  );
}
