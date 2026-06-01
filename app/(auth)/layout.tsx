import React from "react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center bg-background text-foreground">
      <main className="w-full max-w-md mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
