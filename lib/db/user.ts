import { createServerClient } from "@/lib/supabase/server";
import { Profile, UserXp, Streak, Heart } from "@/types";

export interface UserProgressData {
  profile: Profile;
  xp: UserXp;
  streak: Streak;
  hearts: Heart;
}

/**
 * Mengambil data profil dan seluruh progres gamifikasi pengguna secara lengkap.
 */
export async function getUserProgress(userId: string): Promise<UserProgressData> {
  const supabase = await createServerClient();

  // Mengambil data secara paralel untuk performa yang optimal
  const [profileRes, xpRes, streakRes, heartsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    supabase.from("user_xp").select("*").eq("user_id", userId).single(),
    supabase.from("streaks").select("*").eq("user_id", userId).single(),
    supabase.from("hearts").select("*").eq("user_id", userId).single(),
  ]);

  if (profileRes.error) {
    console.error("Gagal mengambil data profil:", profileRes.error);
    throw profileRes.error;
  }
  if (xpRes.error) {
    console.error("Gagal mengambil data XP:", xpRes.error);
    throw xpRes.error;
  }
  if (streakRes.error) {
    console.error("Gagal mengambil data streak:", streakRes.error);
    throw streakRes.error;
  }
  if (heartsRes.error) {
    console.error("Gagal mengambil data hearts:", heartsRes.error);
    throw heartsRes.error;
  }

  return {
    profile: profileRes.data as Profile,
    xp: xpRes.data as UserXp,
    streak: streakRes.data as Streak,
    hearts: heartsRes.data as Heart,
  };
}
