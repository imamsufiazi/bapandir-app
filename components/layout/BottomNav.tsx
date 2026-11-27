"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, BookOpen, Repeat, Trophy, User } from "lucide-react";

export default function BottomNav() {
  const pathname = usePathname();

  // Hide bottom navigation on focused lesson and result screens
  const isFocusedScreen = pathname?.startsWith("/lesson/") || pathname?.startsWith("/result/");
  if (isFocusedScreen) return null;

  const navItems = [
    { label: "Belajar", href: "/home", icon: Compass },
    { label: "Kamus", href: "/vocabulary", icon: BookOpen },
    { label: "Ulasan", href: "/review", icon: Repeat },
    { label: "Klasemen", href: "/leaderboard", icon: Trophy },
    { label: "Profil", href: "/profile", icon: User },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 h-16 bg-white/95 dark:bg-[#1b1511]/95 border-t border-gray-100 dark:border-amber-950/20 backdrop-blur-md z-40 flex items-center justify-around px-2 shadow-[0_-4px_16px_rgba(0,0,0,0.02)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.15)] pb-safe">
      {navItems.map((item) => {
        const Icon = item.icon;
        // Match exact href or nested pages (e.g. /lesson/[id] or /vocabulary/[id])
        const isActive = pathname === item.href || pathname?.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            className="flex flex-col items-center justify-center flex-1 h-full py-1 group cursor-pointer transition-all duration-200 focus:outline-none touch-manipulation"
            aria-current={isActive ? "page" : undefined}
          >
            {/* Nav Icon wrapper with scale animation */}
            <div
              className={`relative flex items-center justify-center w-10 h-8 rounded-xl transition-all duration-300 ${
                isActive
                  ? "text-[#e5a93b] scale-110 dark:text-[#f3c26d]"
                  : "text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-amber-100 active:scale-95"
              }`}
            >
              <Icon className="w-[22px] h-[22px] stroke-[2.25]" />
            </div>

            {/* Label */}
            <span
              className={`text-[10px] font-medium tracking-wide mt-0.5 transition-colors duration-300 ${
                isActive
                  ? "text-[#e5a93b] dark:text-[#f3c26d] font-bold"
                  : "text-gray-500 dark:text-gray-400 group-hover:text-gray-700 dark:group-hover:text-gray-300"
              }`}
            >
              {item.label}
            </span>
          </Link>
        );
      })}
    </nav>
  );
}
