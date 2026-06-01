"use client";

import React from "react";
import { useUiStore, MotivationCode } from "@/stores/uiStore";
import { Heart, Compass, Palette, GraduationCap, HelpCircle } from "lucide-react";
import Card from "@/components/ui/Card";

interface MotivationOption {
  code: MotivationCode;
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  colorClass: string;
  bgLightClass: string;
}

const motivationOptions: MotivationOption[] = [
  {
    code: "culture",
    title: "Melestarikan Budaya Banjar",
    description: "Peduli warisan budaya, sastra, dan kesenian khas Kalsel.",
    icon: Palette,
    colorClass: "text-sasirangan-yellow-dark dark:text-sasirangan-yellow",
    bgLightClass: "bg-sasirangan-yellow-light/20 dark:bg-sasirangan-yellow-light/5",
  },
  {
    code: "family",
    title: "Keluarga & Teman",
    description: "Berbincang akrab dengan kerabat dekat atau keluarga besar.",
    icon: Heart,
    colorClass: "text-sasirangan-red-dark dark:text-[#ff6b6b]",
    bgLightClass: "bg-sasirangan-red-light/20 dark:bg-sasirangan-red-light/5",
  },
  {
    code: "travel",
    title: "Traveling & Wisata Kalsel",
    description: "Menyusuri pasar terapung, kulineran, & bepergian lancar.",
    icon: Compass,
    colorClass: "text-sasirangan-blue-dark dark:text-[#5fa8e9]",
    bgLightClass: "bg-sasirangan-blue-light/20 dark:bg-sasirangan-blue-light/5",
  },
  {
    code: "language_lover",
    title: "Hobi & Pecinta Bahasa",
    description: "Suka mempelajari bahasa daerah baru di Nusantara.",
    icon: GraduationCap,
    colorClass: "text-sasirangan-green-dark dark:text-[#58cc02]",
    bgLightClass: "bg-sasirangan-green-light/20 dark:bg-sasirangan-green-light/5",
  },
  {
    code: "other",
    title: "Lainnya",
    description: "Alasan personal atau profesional lainnya.",
    icon: HelpCircle,
    colorClass: "text-sasirangan-brown-dark dark:text-sasirangan-brown-light",
    bgLightClass: "bg-sasirangan-brown-light/20 dark:bg-sasirangan-brown-light/5",
  },
];

interface MotivationPickerProps {
  onSelect?: (code: MotivationCode) => void;
}

export default function MotivationPicker({ onSelect }: MotivationPickerProps) {
  const { selectedMotivation, setSelectedMotivation } = useUiStore();

  const handleSelect = (code: MotivationCode) => {
    setSelectedMotivation(code);
    if (onSelect) {
      onSelect(code);
    }
  };

  return (
    <div className="w-full flex flex-col gap-3">
      {motivationOptions.map((option) => {
        const IconComponent = option.icon;
        const isSelected = selectedMotivation === option.code;

        return (
          <button
            key={option.code}
            onClick={() => handleSelect(option.code)}
            className="w-full text-left focus:outline-none transition-all select-none touch-manipulation"
            type="button"
          >
            <Card
              className={`flex items-center gap-4 p-4 border-2 transition-all duration-200 cursor-pointer ${
                isSelected
                  ? "border-[#e5a93b] bg-amber-50/20 dark:bg-amber-950/10 shadow-[0_4px_0_#b87e1a] translate-y-[-2px]"
                  : "border-gray-200 dark:border-amber-950/20 hover:border-gray-300 dark:hover:border-amber-950/40 hover:bg-gray-50/30 dark:hover:bg-amber-950/5 shadow-[0_2px_0_rgba(0,0,0,0.02)] active:translate-y-[2px] active:shadow-none"
              }`}
            >
              {/* Icon Container */}
              <div
                className={`p-3 rounded-2xl ${option.bgLightClass} ${option.colorClass} flex items-center justify-center shrink-0`}
              >
                <IconComponent className="w-6 h-6" />
              </div>

              {/* Text Description */}
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-sm text-gray-900 dark:text-amber-50 leading-snug">
                  {option.title}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-normal">
                  {option.description}
                </p>
              </div>

              {/* Radio Indicator */}
              <div className="shrink-0 flex items-center justify-center">
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    isSelected
                      ? "border-[#e5a93b] bg-[#e5a93b]"
                      : "border-gray-300 dark:border-amber-900/40"
                  }`}
                >
                  {isSelected && (
                    <div className="w-2 h-2 rounded-full bg-white" />
                  )}
                </div>
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
