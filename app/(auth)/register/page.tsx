import React from "react";
import { AuthForm } from "@/components/ui";

export default function RegisterPage() {
  return (
    <div className="w-full flex items-center justify-center min-h-[85vh] px-4">
      <div className="w-full max-w-sm">
        <AuthForm type="register" />
      </div>
    </div>
  );
}

