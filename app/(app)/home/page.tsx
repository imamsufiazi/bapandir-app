import React from "react";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getCoursePath, UnitWithPathInfo } from "@/lib/actions/lesson";
import { HomeClient } from "./HomeClient";

export default async function HomePage() {
  const supabase = await createServerClient();

  // 1. Verifikasi sesi pengguna di server
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect("/login");
  }

  // 2. Ambil data course "banjar-untuk-pemula"
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .select("id")
    .eq("slug", "banjar-untuk-pemula")
    .single();

  if (courseError || !course) {
    console.error("⚠️ Failed to load default course 'banjar-untuk-pemula':", courseError?.message);
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-amber-50/20 dark:bg-[#120d0a] px-4 text-center">
        <p className="text-sm font-black text-gray-500 uppercase tracking-wider">
          Kursus tidak ditemukan
        </p>
        <p className="text-xs text-gray-400 mt-1 max-w-xs">
          Pastikan seeder telah dijalankan (`npm run seed`) untuk mengisi database kurikulum awal.
        </p>
      </div>
    );
  }

  // 3. Ambil data path kurikulum lengkap (XP, completed, unlocked) secara server-authoritative
  let coursePath: UnitWithPathInfo[] = [];
  try {
    coursePath = await getCoursePath(course.id);
  } catch (error) {
    console.error("⚠️ Failed to load course path:", error);
  }

  // 4. Render HomeClient presentasional di sisi client
  return <HomeClient coursePath={coursePath} />;
}
