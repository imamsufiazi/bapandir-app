import React from "react";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerClient } from "@/lib/supabase/server";
import { getUserProgress } from "@/lib/db/user";
import {
  Trophy,
  Flame,
  Sparkles,
  Target,
  GraduationCap,
  Calendar,
  UserCheck,
  Award,
  Settings,
} from "lucide-react";
import Card, { CardContent } from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import LogoutButton from "./LogoutButton";

export default async function ProfilePage() {
  const supabase = await createServerClient();

  // 1. Get authenticated user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (authError || !user) {
    redirect("/login");
  }

  // 2. Fetch User progress, profile, XP, streaks, hearts
  let progressData;
  try {
    progressData = await getUserProgress(user.id);
  } catch (error) {
    console.error("Gagal memuat progres user:", error);
    redirect("/login");
  }

  const { profile, xp, streak } = progressData;

  // 3. Fetch completed lessons count
  const { count: completedLessonsCount } = await supabase
    .from("user_lesson_progress")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("status", "completed");

  const resolvedCompletedCount = completedLessonsCount ?? 0;

  // 4. Fetch achievements and user unlocked achievements
  const { data: achievements } = await supabase.from("achievements").select("*");

  const { data: userAchievements } = await supabase
    .from("user_achievements")
    .select("achievement_id, earned_at")
    .eq("user_id", user.id);

  // Map earned achievements
  const earnedMap = new Map<string, string>();
  if (userAchievements) {
    userAchievements.forEach((ua) => {
      earnedMap.set(ua.achievement_id, ua.earned_at);
    });
  }

  // Format date
  const joinedDate = profile.created_at
    ? new Intl.DateTimeFormat("id-ID", { year: "numeric", month: "long" }).format(
        new Date(profile.created_at),
      )
    : "-";

  // Initials for avatar fallback
  const fallbackInitial = (profile.display_name || profile.username || "?")
    .substring(0, 1)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-gray-50/50 dark:bg-[#1b1511]/40 pb-12">
      {/* Top Banner Gradient with Ornament */}
      <div className="h-32 bg-gradient-to-r from-[#e5a93b] via-[#f3c26d] to-[#8a6542] dark:from-[#b87e1a] dark:via-[#775535] dark:to-[#5c4128] opacity-90 relative overflow-hidden">
        {/* Subtle Banjar Ornament (Rumah Bubungan Tinggi Silhouette) */}
        <div className="absolute top-1.5 left-0 right-0 opacity-30 pointer-events-none flex justify-center">
          <svg
            viewBox="0 0 800 120"
            className="w-[150%] h-24 text-white fill-current"
            preserveAspectRatio="none"
          >
            {/* Center High Roof */}
            <path d="M400,10 L440,60 L500,75 L800,95 L800,120 L0,120 L0,95 L300,75 L360,60 Z" />
            <path d="M380,50 L420,50 L420,120 L380,120 Z" fillOpacity="0.5" />
            {/* Left and Right extensions */}
            <path d="M300,80 L350,80 L350,120 L300,120 Z" fillOpacity="0.4" />
            <path d="M450,80 L500,80 L500,120 L450,120 Z" fillOpacity="0.4" />
            <path d="M100,100 L250,100 L250,120 L100,120 Z" fillOpacity="0.3" />
            <path d="M550,100 L700,100 L700,120 L550,120 Z" fillOpacity="0.3" />
          </svg>
        </div>

        <Link
          href="/settings"
          className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 dark:bg-black/20 dark:hover:bg-black/30 text-white rounded-full transition-all duration-200 backdrop-blur-sm shadow-sm z-20 active:scale-90"
          aria-label="Pengaturan"
        >
          <Settings className="w-5 h-5 stroke-[2]" />
        </Link>
      </div>

      {/* Content Container */}
      <div className="max-w-md mx-auto px-4 -mt-16 relative z-10 space-y-6">
        {/* Profile Card Header */}
        <Card className="border-t-4 border-[#e5a93b] dark:border-[#f3c26d]">
          <CardContent className="pt-6 text-center space-y-4">
            {/* Avatar container */}
            <div className="relative inline-block">
              {profile.avatar_url ? (
                <Image
                  src={profile.avatar_url}
                  alt={profile.display_name || profile.username}
                  width={96}
                  height={96}
                  className="w-24 h-24 rounded-full border-4 border-white dark:border-[#201914] shadow-md object-cover animate-fade-in"
                />
              ) : (
                <div className="w-24 h-24 rounded-full border-4 border-white dark:border-[#201914] shadow-md bg-gradient-to-br from-[#e5a93b] to-[#8a6542] flex items-center justify-center text-white text-3xl font-extrabold tracking-wide">
                  {fallbackInitial}
                </div>
              )}
              {profile.is_validator && (
                <span className="absolute bottom-0 right-0 bg-[#e5a93b] text-white p-1.5 rounded-full shadow border-2 border-white dark:border-[#201914] title='Validator Konten'">
                  <UserCheck className="w-4 h-4" />
                </span>
              )}
            </div>

            {/* Profile Info */}
            <div className="space-y-1">
              <h2 className="text-xl font-bold text-gray-900 dark:text-amber-50">
                {profile.display_name || profile.username}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                @{profile.username}
              </p>
            </div>

            {/* Badges/Tags */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              {profile.is_validator && (
                <Badge variant="yellow" className="px-3 py-1 font-bold">
                  Validator Konten
                </Badge>
              )}
              {profile.motivation && (
                <Badge
                  variant="brown"
                  styleType="outline"
                  className="px-3 py-1 bg-amber-50/50 dark:bg-amber-950/10 border-[#e5a93b]/20 text-[#8a6542] dark:text-[#f3c26d]"
                >
                  🎯 {profile.motivation}
                </Badge>
              )}
            </div>

            {/* Joined Date */}
            <div className="flex items-center justify-center gap-2 text-xs text-slate-500 dark:text-gray-400 py-3.5 bg-gray-50/60 dark:bg-amber-950/10 border-t border-gray-100 dark:border-amber-950/10 w-full rounded-b-3xl mt-4">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Bergabung sejak {joinedDate}</span>
            </div>
          </CardContent>
        </Card>

        {/* Statistics Grid */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
            Statistik Belajar
          </h3>

          <div className="grid grid-cols-2 gap-3">
            {/* XP Stats */}
            <Card className="hover:shadow-md transition-shadow h-full flex flex-col justify-center">
              <CardContent className="p-4 flex items-center gap-3 w-full">
                <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 text-[#e5a93b] shrink-0">
                  <Sparkles className="w-5 h-5 stroke-[2.25]" />
                </div>
                <div>
                  <div className="text-xl font-black text-gray-900 dark:text-amber-50 tracking-tight">
                    {xp?.total_xp ?? 0}
                  </div>
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                    Total XP
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Current Streak */}
            <Card className="hover:shadow-md transition-shadow h-full flex flex-col justify-center">
              <CardContent className="p-4 flex items-center gap-3 w-full">
                <div className="p-2.5 rounded-2xl bg-orange-50 dark:bg-orange-950/20 text-orange-500 shrink-0">
                  <Flame className="w-5 h-5 stroke-[2.25]" />
                </div>
                <div>
                  <div className="text-xl font-black text-gray-900 dark:text-amber-50 tracking-tight">
                    {streak?.current_streak ?? 0} Hari
                  </div>
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                    Streak Saat Ini
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Longest Streak */}
            <Card className="hover:shadow-md transition-shadow h-full flex flex-col justify-center">
              <CardContent className="p-4 flex items-center gap-3 w-full">
                <div className="p-2.5 rounded-2xl bg-red-50 dark:bg-red-950/20 text-red-500 shrink-0">
                  <Trophy className="w-5 h-5 stroke-[2.25]" />
                </div>
                <div>
                  <div className="text-xl font-black text-gray-900 dark:text-amber-50 tracking-tight">
                    {streak?.longest_streak ?? 0} Hari
                  </div>
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                    Streak Terpanjang
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Lessons Completed */}
            <Card className="hover:shadow-md transition-shadow h-full flex flex-col justify-center">
              <CardContent className="p-4 flex items-center gap-3 w-full">
                <div className="p-2.5 rounded-2xl bg-green-50 dark:bg-green-950/20 text-green-600 shrink-0">
                  <GraduationCap className="w-5 h-5 stroke-[2.25]" />
                </div>
                <div>
                  <div className="text-xl font-black text-gray-900 dark:text-amber-50 tracking-tight">
                    {resolvedCompletedCount}
                  </div>
                  <div className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wide">
                    Selesai Belajar
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Daily Goal Progress Card */}
        <Card className="overflow-visible">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-[#8a6542] dark:text-[#f3c26d]" />
                <span className="font-bold text-gray-900 dark:text-amber-50 text-sm">
                  Target Harian XP
                </span>
              </div>
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-amber-950/20 px-2 py-1 rounded-lg">
                {profile.learn_goal_xp_daily} XP
              </span>
            </div>

            {/* Quick motivative message */}
            <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
              Konsistensi adalah kunci menguasai bahasa Banjar. Selesaikan minimal 1-2 pelajaran
              setiap hari untuk mencapai target belajar Anda.
            </p>
          </CardContent>
        </Card>

        {/* Achievements Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest pl-1">
            Koleksi Pencapaian
          </h3>

          <div className="space-y-3">
            {achievements && achievements.length > 0 ? (
              achievements.map((ach) => {
                const isEarned = earnedMap.has(ach.id);
                const earnedAt = earnedMap.get(ach.id);
                const formattedEarnedDate = earnedAt
                  ? new Intl.DateTimeFormat("id-ID", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    }).format(new Date(earnedAt))
                  : null;

                return (
                  <Card
                    key={ach.id}
                    className={`transition-all duration-300 ${
                      isEarned
                        ? "border-l-4 border-amber-500 bg-[#fffbeb] dark:bg-amber-950/5"
                        : "opacity-60 grayscale bg-gray-50/50 dark:bg-[#1b1511]/10"
                    }`}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      {/* Badge Icon Wrapper */}
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm ${
                          isEarned
                            ? "bg-gradient-to-br from-amber-400 to-[#e5a93b] text-white"
                            : "bg-gray-200 dark:bg-amber-950/20 text-gray-400"
                        }`}
                      >
                        <Award className="w-6 h-6 stroke-[2]" />
                      </div>

                      {/* Content details */}
                      <div className="flex-grow space-y-0.5">
                        <div className="flex items-center justify-between">
                          <h4 className="font-bold text-sm text-gray-900 dark:text-amber-50">
                            {ach.title}
                          </h4>
                          {isEarned && (
                            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/30 px-2 py-0.5 rounded-full">
                              Terbuka
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                          {ach.description}
                        </p>
                        {isEarned && formattedEarnedDate && (
                          <div className="text-[10px] text-gray-400 dark:text-gray-500 pt-1">
                            Diperoleh pada {formattedEarnedDate}
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            ) : (
              <div className="text-center py-6 text-xs text-gray-400 dark:text-gray-500">
                Pencapaian belum dikonfigurasi.
              </div>
            )}
          </div>
        </div>

        {/* Action Panel / Logout */}
        <div className="pt-4 flex justify-center">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
