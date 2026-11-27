"use client";

import React from "react";
import { motion } from "motion/react";

export interface ButtonProps extends Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> {
  variant?: "primary" | "secondary" | "success" | "danger" | "outline" | "ghost" | "link";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export default function Button({
  children,
  className = "",
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  type = "button",
  ...props
}: ButtonProps) {
  // Styles for each variant matching Bapandir's natural Sasirangan dyes
  const variantStyles = {
    primary:
      "bg-[#e5a93b] hover:bg-[#d0952b] active:bg-[#b87e1a] text-white shadow-[0_4px_0_#b87e1a] hover:shadow-[0_2px_0_#b87e1a] active:translate-y-[4px] active:shadow-none border-b-4 border-[#b87e1a] active:border-b-0",
    secondary:
      "bg-[#8a6542] hover:bg-[#775535] active:bg-[#5c4128] text-white shadow-[0_4px_0_#5c4128] hover:shadow-[0_2px_0_#5c4128] active:translate-y-[4px] active:shadow-none border-b-4 border-[#5c4128] active:border-b-0",
    success:
      "bg-[#58cc02] hover:bg-[#4cb302] active:bg-[#3d8f02] text-white shadow-[0_4px_0_#3d8f02] hover:shadow-[0_2px_0_#3d8f02] active:translate-y-[4px] active:shadow-none border-b-4 border-[#3d8f02] active:border-b-0",
    danger:
      "bg-[#ea2b2b] hover:bg-[#d32121] active:bg-[#a01818] text-white shadow-[0_4px_0_#a01818] hover:shadow-[0_2px_0_#a01818] active:translate-y-[4px] active:shadow-none border-b-4 border-[#a01818] active:border-b-0",
    outline:
      "bg-white dark:bg-[#1b1511] border-2 border-gray-200 dark:border-amber-950/40 text-gray-700 dark:text-amber-100 hover:bg-gray-50/50 dark:hover:bg-amber-950/10 shadow-[0_2px_0_rgba(0,0,0,0.03)]",
    ghost:
      "bg-transparent text-gray-600 dark:text-amber-200/90 hover:bg-gray-100/50 dark:hover:bg-amber-950/20",
    link: "bg-transparent p-0 min-h-0 text-[#e5a93b] hover:text-[#b87e1a] dark:text-[#f3c26d] dark:hover:text-[#e5a93b] hover:underline font-semibold shadow-none border-0",
  };

  // Sizes ensuring touch target compliance (>= 44px for interaction)
  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs min-h-[36px] rounded-lg",
    md: "px-5 py-2.5 text-sm min-h-[44px] rounded-xl font-bold tracking-wide",
    lg: "px-6 py-3.5 text-base min-h-[50px] rounded-2xl font-bold tracking-wide",
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || isLoading}
      whileTap={disabled || isLoading || variant === "link" ? undefined : { scale: 0.98 }}
      className={`
        inline-flex items-center justify-center font-bold transition-all duration-150
        focus:outline-none focus:ring-2 focus:ring-[#e5a93b]/40 disabled:opacity-50 
        disabled:pointer-events-none disabled:translate-y-0 disabled:shadow-none select-none touch-manipulation
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center justify-center gap-2">
          {/* Spinner */}
          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span>Memuat...</span>
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2">
          {leftIcon && <span className="inline-flex shrink-0">{leftIcon}</span>}
          {children}
          {rightIcon && <span className="inline-flex shrink-0">{rightIcon}</span>}
        </span>
      )}
    </motion.button>
  );
}
