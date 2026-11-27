import React from "react";
import Link from "next/link";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { getLesson } from "@/lib/actions/lesson";
import { createServerClient } from "@/lib/supabase/server";
import { env } from "@/lib/utils/env";
import { LessonSessionClient } from "@/components/lesson/LessonSessionClient";

interface PageProps {
  params: Promise<{ lessonId: string }>;
}

export default async function LessonPage({ params }: PageProps) {
  const { lessonId } = await params;

  try {
    // 1. Initialize Supabase and check session
    const supabase = await createServerClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center space-y-6">
          <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/20 rounded-full flex items-center justify-center border border-rose-100 dark:border-rose-900/40">
            <AlertCircle className="w-8 h-8 text-rose-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold">Akses Ditolak</h1>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Anda harus masuk terlebih dahulu untuk memulai sesi pelajaran.
            </p>
          </div>
          <Link
            href="/login"
            className="bg-amber-500 hover:bg-amber-600 text-white font-semibold py-3 px-6 rounded-xl transition-all duration-200 shadow-sm"
          >
            Masuk Sekarang
          </Link>
        </div>
      );
    }

    // 2. Fetch the user's current hearts count (including refilling if empty)
    const { data: heartsRows, error: heartsError } = await supabase.rpc("get_hearts", {
      p_user_id: user.id,
      p_heart_refill_minutes: env.HEART_REFILL_MINUTES,
    });

    if (heartsError || !heartsRows || heartsRows.length === 0) {
      throw new Error(`Failed to retrieve hearts: ${heartsError?.message}`);
    }

    const currentHearts = heartsRows[0].current_hearts;

    // 3. Fetch lesson payload (questions, answer options, signed audio URLs)
    const { lesson, questions } = await getLesson(lessonId);

    if (questions.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center space-y-6">
          <div className="w-16 h-16 bg-amber-50 dark:bg-amber-950/30 rounded-full flex items-center justify-center border border-amber-100 dark:border-amber-900/40">
            <AlertCircle className="w-8 h-8 text-amber-500" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold">Materi Belum Tersedia</h1>
            <p className="text-sm text-slate-500 max-w-xs leading-relaxed">
              Pelajaran &quot;{lesson.title}&quot; saat ini belum memiliki daftar pertanyaan yang
              valid.
            </p>
          </div>
          <Link
            href="/home"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold py-3 px-6 rounded-xl transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Home</span>
          </Link>
        </div>
      );
    }

    // 4. Render client component orchestrator for gameplay
    return (
      <LessonSessionClient
        lessonId={lessonId}
        lessonTitle={lesson.title}
        questions={questions}
        initialHearts={currentHearts}
      />
    );
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (err: any) {
    console.error("❌ LessonPage Server Rendering Exception:", err);

    return (
      <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center space-y-6 bg-white dark:bg-slate-950">
        <div className="w-16 h-16 bg-rose-50 dark:bg-rose-950/20 rounded-full flex items-center justify-center border border-rose-100 dark:border-rose-900/40">
          <AlertCircle className="w-8 h-8 text-rose-500 animate-bounce" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-bold">Gagal Memuat Pelajaran</h1>
          <p className="text-sm text-slate-500 max-w-sm leading-relaxed">
            {err.message ||
              "Terjadi kesalahan internal saat menyiapkan data belajar. Silakan coba beberapa saat lagi."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/home"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold py-3 px-6 rounded-xl transition-all duration-200"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Peta Level</span>
          </Link>
        </div>
      </div>
    );
  }
}
