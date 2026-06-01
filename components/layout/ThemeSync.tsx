"use client";

import { useEffect } from "react";
import { useUiStore } from "@/stores/uiStore";

/**
 * Client component that synchronizes the Zustand uiStore theme state
 * with the document root class (dark mode class).
 */
export default function ThemeSync() {
  const theme = useUiStore((state) => state.theme);

  useEffect(() => {
    if (theme === "light") {
      document.documentElement.classList.remove("dark");
    } else {
      document.documentElement.classList.add("dark");
    }
  }, [theme]);

  return null;
}
