import React from "react";
import { AuthForm } from "@/components/ui";

export default function LoginPage() {
  return (
    <div className="w-full flex items-center justify-center min-h-[80vh] px-4">
      <div className="w-full max-w-sm">
        <AuthForm type="login" />
      </div>
    </div>
  );
}

