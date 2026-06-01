import React from "react";

interface AppShellProps {
  children: React.ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-screen w-full bg-amber-50/30 dark:bg-[#100b08] flex justify-center items-stretch transition-colors duration-300">
      <div className="app-shell relative border-gray-200/50 dark:border-amber-950/20 shadow-2xl overflow-x-hidden flex flex-col w-full bg-background bg-sasirangan-light dark:bg-sasirangan-dark transition-all duration-300">
        {children}
      </div>
    </div>
  );
}
