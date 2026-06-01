import React from "react";

interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "text" | "circular" | "rectangular";
}

export default function Skeleton({
  variant = "rectangular",
  className = "",
  ...props
}: SkeletonProps) {
  const variantClasses = {
    text: "h-4 w-full rounded-md",
    circular: "rounded-full",
    rectangular: "rounded-2xl",
  };

  return (
    <div
      className={`
        animate-pulse bg-gray-200/80 dark:bg-amber-950/20
        ${variantClasses[variant]}
        ${className}
      `}
      {...props}
    />
  );
}
