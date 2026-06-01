"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { createBrowserClient } from "@/lib/supabase/client";
import Button from "@/components/ui/Button";

export default function LogoutButton() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const supabase = createBrowserClient();

  const handleLogout = async () => {
    setIsLoading(true);
    try {
      await supabase.auth.signOut();
      // Clear localStorage or store values if necessary
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Gagal melakukan keluar:", error);
      setIsLoading(false);
    }
  };

  return (
    <Button
      variant="danger"
      onClick={handleLogout}
      isLoading={isLoading}
      leftIcon={<LogOut className="w-4 h-4" />}
      className="w-full justify-center md:max-w-xs"
    >
      Keluar Akun
    </Button>
  );
}
