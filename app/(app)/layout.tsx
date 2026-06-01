import React from "react";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getUserProgress } from "@/lib/db/user";
import { AppShell, BottomNav, StoreHydrator } from "@/components/layout";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createServerClient();
  
  // Verifikasi sesi pengguna secara server-side
  const { data: { user }, error: sessionError } = await supabase.auth.getUser();
  if (!user || sessionError) {
    redirect("/login");
  }

  // Mengambil progres awal pengguna untuk hidrasi store
  let progressData;
  try {
    progressData = await getUserProgress(user.id);
  } catch (error) {
    console.error("Gagal mengambil progres pengguna di layout:", error);
    // Jika data tidak ditemukan atau terjadi eror, arahkan kembali ke login
    redirect("/login");
  }

  return (
    <>
      {/* Menghidrasi store Zustand secara instan di klien */}
      <StoreHydrator initialData={progressData} />
      
      {/* Frame utama aplikasi (mobile-first AppShell) */}
      <AppShell>
        {/* Kontainer konten utama halaman (scrollable) */}
        <main className="flex-grow w-full overflow-y-auto pb-20 relative">
          {children}
        </main>
        
        {/* Menu navigasi bawah yang persisten */}
        <BottomNav />
      </AppShell>
    </>
  );
}
