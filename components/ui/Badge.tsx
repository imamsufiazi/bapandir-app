import React from "react";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "yellow" | "green" | "red" | "purple" | "blue" | "brown" | "gray";
  styleType?: "filled" | "outline";
}

export default function Badge({
  children,
  className = "",
  variant = "gray",
  styleType = "filled",
  ...props
}: BadgeProps) {
  // Theme color styling mapped to Sasirangan Heritage Palette (and dark mode contrasts)
  const filledStyles = {
    yellow:
      "bg-[#fbe6c2] text-[#b87e1a] dark:bg-[#3f2e10] dark:text-[#f3c26d] border border-[#f5d093]/30 dark:border-amber-950/30",
    green:
      "bg-[#d1ebd8] text-[#1e5a39] dark:bg-[#12301e] dark:text-[#78d49a] border border-[#aedec0]/30 dark:border-emerald-950/30",
    red:
      "bg-[#f7d6d0] text-[#8e2b19] dark:bg-[#44170f] dark:text-[#f48a77] border border-[#f0b2a7]/30 dark:border-red-950/30",
    purple:
      "bg-[#e6def2] text-[#4d2f6b] dark:bg-[#241433] dark:text-[#c4a9e5] border border-[#cebde3]/30 dark:border-purple-950/30",
    blue:
      "bg-[#d3e2ee] text-[#1b3d5b] dark:bg-[#0f2233] dark:text-[#88b0d6] border border-[#a2c2df]/30 dark:border-blue-950/30",
    brown:
      "bg-[#eeded1] text-[#5c4128] dark:bg-[#2d2014] dark:text-[#c0a38b] border border-[#ddbfa6]/30 dark:border-amber-950/30",
    gray:
      "bg-gray-100 text-gray-700 dark:bg-[#241d19] dark:text-gray-300 border border-gray-200/50 dark:border-amber-950/10",
  };

  const outlineStyles = {
    yellow:
      "bg-transparent text-[#e5a93b] border-2 border-[#e5a93b] dark:text-[#f3c26d] dark:border-[#f3c26d]",
    green:
      "bg-transparent text-[#2d8a57] border-2 border-[#2d8a57] dark:text-[#44b078] dark:border-[#44b078]",
    red:
      "bg-transparent text-[#c84b31] border-2 border-[#c84b31] dark:text-[#e4644a] dark:border-[#e4644a]",
    purple:
      "bg-transparent text-[#704899] border-2 border-[#704899] dark:text-[#9c78c7] dark:border-[#9c78c7]",
    blue:
      "bg-transparent text-[#2c5e8a] border-2 border-[#2c5e8a] dark:text-[#4d86b8] dark:border-[#4d86b8]",
    brown:
      "bg-transparent text-[#8a6542] border-2 border-[#8a6542] dark:text-[#a6805d] dark:border-[#a6805d]",
    gray:
      "bg-transparent text-gray-500 border-2 border-gray-300 dark:text-gray-400 dark:border-gray-700",
  };

  const colorStyle = styleType === "filled" ? filledStyles[variant] : outlineStyles[variant];

  return (
    <span
      className={`
        inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold tracking-wide select-none
        ${colorStyle}
        ${className}
      `}
      {...props}
    >
      {children}
    </span>
  );
}
