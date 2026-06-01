"use client";

import React from "react";
import { motion } from "motion/react";

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
  label?: string;
  className?: string;
}

export default function Toggle({
  checked,
  onChange,
  disabled = false,
  id,
  label,
  className = "",
}: ToggleProps) {
  const handleToggle = () => {
    if (!disabled) {
      onChange(!checked);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      onChange(!checked);
    }
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Visual Switch Container */}
      <div
        id={id}
        role="switch"
        aria-checked={checked}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        onKeyDown={handleKeyDown}
        onClick={handleToggle}
        className={`
          relative w-11 h-6 rounded-full cursor-pointer transition-colors duration-300 outline-none
          focus:ring-2 focus:ring-[#e5a93b]/40 focus:ring-offset-2 dark:focus:ring-offset-[#100b08]
          ${checked ? "bg-[#58cc02]" : "bg-gray-200 dark:bg-amber-950/20"}
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          touch-manipulation min-h-[44px] flex items-center px-1
        `}
        style={{ minWidth: "44px" }} // WCAG Touch Target 44px
      >
        {/* Animated Sliding Thumb */}
        <motion.div
          layout
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
          className="w-4.5 h-4.5 bg-white rounded-full shadow-md shrink-0"
          animate={{ x: checked ? 20 : 0 }}
        />
      </div>

      {label && (
        <label
          htmlFor={id}
          onClick={handleToggle}
          className={`text-sm font-semibold text-gray-700 dark:text-amber-100 cursor-pointer ${
            disabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {label}
        </label>
      )}
    </div>
  );
}
