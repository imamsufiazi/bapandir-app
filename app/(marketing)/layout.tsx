import React from "react";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <main className="flex-grow w-full max-w-md mx-auto px-4 py-6">{children}</main>
    </div>
  );
}
