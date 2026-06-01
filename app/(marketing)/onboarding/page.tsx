"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import MascotPlayer from "@/components/character/MascotPlayer";
import OnboardingCarousel from "@/components/lesson/OnboardingCarousel";
import MotivationPicker from "@/components/lesson/MotivationPicker";
import Button from "@/components/ui/Button";
import { ArrowRight, UserCheck } from "lucide-react";

type OnboardingStep = "carousel" | "motivation" | "cta";

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<OnboardingStep>("carousel");

  const handleCarouselComplete = () => {
    setStep("motivation");
  };

  const handleMotivationSelect = () => {
    // Automatically advance to CTA step once motivation is chosen
    setTimeout(() => {
      setStep("cta");
    }, 450);
  };

  return (
    <div className="app-shell min-h-screen bg-gradient-to-b from-background to-[#eeded1]/20 dark:to-[#1b1511]/40">
      <main className="flex-1 flex flex-col items-center justify-between p-6 max-w-md mx-auto w-full">
        {/* Dynamic Mascot Player based on current onboarding step */}
        <div className="w-full flex justify-center py-4">
          <MascotPlayer
            state={
              step === "carousel"
                ? "welcome"
                : step === "motivation"
                ? "thinking"
                : "happy"
            }
            character={step === "motivation" ? "galuh" : "tuntung"}
            size="lg"
            className="transition-all duration-500 hover:scale-105"
          />
        </div>

        {/* Multi-step Onboarding Container */}
        <div className="w-full flex-1 flex flex-col justify-center mt-2">
          {step === "carousel" && (
            <OnboardingCarousel onComplete={handleCarouselComplete} />
          )}

          {step === "motivation" && (
            <div className="w-full flex flex-col gap-6 animate-fadeIn">
              <div className="text-center">
                <div className="inline-flex px-3 py-1.5 rounded-full bg-sasirangan-yellow-light/20 dark:bg-sasirangan-yellow-light/5 text-sasirangan-yellow font-bold text-xs uppercase tracking-wider mb-2">
                  🎯 Sasaran Belajar
                </div>
                <h2 className="text-xl font-extrabold text-gray-900 dark:text-amber-50 leading-tight">
                  Apa motivasi utama Anda belajar bahasa Banjar?
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1.5">
                  Ini membantu kami menyusun pengalaman belajar terbaik untuk Anda.
                </p>
              </div>

              {/* Motivation Cards Picker */}
              <div className="max-h-[360px] overflow-y-auto px-1 py-1">
                <MotivationPicker onSelect={handleMotivationSelect} />
              </div>
            </div>
          )}

          {step === "cta" && (
            <div className="w-full flex flex-col text-center gap-6 animate-fadeIn">
              <div>
                <div className="inline-flex px-3 py-1.5 rounded-full bg-sasirangan-green-light/20 dark:bg-sasirangan-green-light/5 text-sasirangan-green font-bold text-xs uppercase tracking-wider mb-2">
                  🎉 Siap Memulai!
                </div>
                <h2 className="text-2xl font-extrabold text-gray-900 dark:text-amber-50 leading-tight">
                  Akun Anda Siap Dibuat
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 px-3">
                  Mari bergabung dengan komunitas Bapandir untuk melestarikan budaya dan mempererat komunikasi.
                </p>
              </div>

              {/* Action Buttons Column */}
              <div className="flex flex-col gap-3.5 mt-4 w-full">
                <Button
                  onClick={() => router.push("/register")}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                  size="lg"
                  className="w-full shadow-md"
                >
                  Daftar Akun Baru
                </Button>

                <Button
                  onClick={() => router.push("/login")}
                  variant="outline"
                  rightIcon={<UserCheck className="w-4 h-4" />}
                  size="lg"
                  className="w-full"
                >
                  Saya Sudah Punya Akun
                </Button>
              </div>

              {/* Back link */}
              <button
                onClick={() => setStep("motivation")}
                className="text-xs text-[#e5a93b] hover:text-[#b87e1a] font-bold underline transition-colors min-h-[44px]"
              >
                Ubah Alasan / Motivasi
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
