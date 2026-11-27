"use client";

import React from "react";
import { motion } from "motion/react";

interface CardProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "onDrag" | "onDragStart" | "onDragEnd" | "onAnimationStart"
> {
  interactive?: boolean;
  onClick?: (e: React.MouseEvent<HTMLDivElement>) => void;
}

export function Card({
  children,
  className = "",
  interactive = false,
  onClick,
  ...props
}: CardProps) {
  const baseClasses = `
    bg-white dark:bg-[#201914] 
    rounded-3xl border border-gray-100 dark:border-amber-950/20 
    shadow-[0_4px_20px_rgba(0,0,0,0.02)] dark:shadow-[0_4px_30px_rgba(0,0,0,0.2)]
    transition-colors duration-300 overflow-hidden
    ${className}
  `;

  if (interactive) {
    return (
      <motion.div
        whileTap={{ scale: 0.98 }}
        whileHover={{ y: -2, boxShadow: "0 10px 30px rgba(0,0,0,0.04)" }}
        onClick={onClick}
        className={`${baseClasses} cursor-pointer hover:border-[#e5a93b]/50 dark:hover:border-[#e5a93b]/30`}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div onClick={onClick} className={baseClasses} {...props}>
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`p-6 pb-3 flex flex-col space-y-1.5 ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardTitle({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={`text-lg font-bold leading-none tracking-tight text-gray-900 dark:text-amber-50 ${className}`}
      {...props}
    >
      {children}
    </h3>
  );
}

export function CardDescription({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p className={`text-xs text-gray-500 dark:text-gray-400 ${className}`} {...props}>
      {children}
    </p>
  );
}

export function CardContent({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const hasPadding =
    className.includes("p-") || className.includes("pt-") || className.includes("py-");
  const basePadding = hasPadding ? "" : "p-6 pt-0";
  return (
    <div className={`${basePadding} ${className}`} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  children,
  className = "",
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`p-6 pt-0 flex items-center border-t border-gray-50/50 dark:border-amber-950/10 mt-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export default Card;
