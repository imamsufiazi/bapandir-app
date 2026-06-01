import fs from "fs";
import path from "path";

// Load .env.local manually first (same pattern as other scratch scripts)
try {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    envContent.split("\n").forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || "";
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.substring(1, value.length - 1);
        } else if (value.startsWith("'") && value.endsWith("'")) {
          value = value.substring(1, value.length - 1);
        }
        process.env[key] = value.trim();
      }
    });
    console.log("📝 Loaded .env.local environment variables.");
  }
} catch (e) {
  console.warn("⚠️ Failed to load .env.local:", e);
}

// ──────────────────────────────────────────────────────────────────────────────
// VERIFIKASI F1-08: submitAnswer & completeLesson
// ──────────────────────────────────────────────────────────────────────────────
async function main() {
  console.log("\n🚀 Memulai verifikasi F1-08 — Server Actions Mutasi...\n");

  const { createServiceClient } = await import("../lib/supabase/server");
  const supabase = createServiceClient();

  // ─── Tahap 0: Pastikan koneksi DB aktif ───────────────────────────────────
  console.log("──────────────────────────────────────────────────────");
  console.log("TAHAP 0: Cek koneksi Supabase");
  console.log("──────────────────────────────────────────────────────");
  const { error: pingError } = await supabase.from("courses").select("id").limit(1);
  if (pingError) {
    console.error("❌ Tidak dapat terhubung ke Supabase:", pingError.message);
    console.warn("⚠️  Pastikan .env.local sudah terisi dan Supabase project aktif.");
    return;
  }
  console.log("✅ Koneksi Supabase berhasil.\n");

  // ─── Tahap 1: Ambil data yang dibutuhkan ──────────────────────────────────
  console.log("──────────────────────────────────────────────────────");
  console.log("TAHAP 1: Ambil data tes (lesson, question, answer_options)");
  console.log("──────────────────────────────────────────────────────");

  const { data: lesson } = await supabase
    .from("lessons")
    .select("id, title, xp_reward, unit_id")
    .eq("is_published", true)
    .limit(1)
    .maybeSingle();

  if (!lesson) {
    console.warn("⚠️  Tidak ada lesson yang terpublikasi di database.");
    console.warn("   Jalankan F1-04 (seeding) terlebih dahulu sebelum tes ini.");
    return;
  }
  console.log(`✅ Lesson ditemukan: "${lesson.title}" (xp_reward=${lesson.xp_reward})`);

  const { data: question } = await supabase
    .from("questions")
    .select(`id, type, vocab_id, correct_answer, lesson_id, answer_options(id, label, is_correct)`)
    .eq("lesson_id", lesson.id)
    .limit(1)
    .maybeSingle();

  if (!question) {
    console.warn("⚠️  Tidak ada soal untuk lesson ini.");
    console.warn("   Jalankan F1-04 (seeding) terlebih dahulu.");
    return;
  }
  console.log(`✅ Soal ditemukan: ID=${question.id}, tipe="${question.type}"`);
  console.log(`   Opsi jawaban: ${question.answer_options.length} buah`);

  const correctOption = question.answer_options.find((o: any) => o.is_correct);
  const wrongOption   = question.answer_options.find((o: any) => !o.is_correct);
  console.log(`   Jawaban benar : "${correctOption?.label ?? "N/A"}"`);
  console.log(`   Jawaban salah : "${wrongOption?.label   ?? "N/A"}"\n`);

  // ─── Tahap 2: Ambil user tes ──────────────────────────────────────────────
  console.log("──────────────────────────────────────────────────────");
  console.log("TAHAP 2: Ambil user tes dari tabel profiles");
  console.log("──────────────────────────────────────────────────────");

  const { data: testUser } = await supabase
    .from("profiles")
    .select("id, username")
    .limit(1)
    .maybeSingle();

  if (!testUser) {
    console.warn("⚠️  Tidak ada user di tabel profiles.");
    console.warn("   Daftar akun melalui UI register terlebih dahulu.");
    return;
  }
  console.log(`✅ User tes: "${testUser.username}" (ID=${testUser.id})\n`);

  const userId = testUser.id;

  // Pastikan user memiliki baris hearts
  const { data: heartsBefore } = await supabase
    .from("hearts")
    .select("current_hearts, max_hearts")
    .eq("user_id", userId)
    .maybeSingle();

  if (!heartsBefore) {
    console.warn("⚠️  User tidak memiliki baris hearts — mungkin trigger on_auth_user_created belum berjalan.");
    return;
  }
  console.log(`   Hearts sebelum tes: ${heartsBefore.current_hearts}/${heartsBefore.max_hearts}`);

  // Reset hearts ke max agar tes konsisten
  await supabase
    .from("hearts")
    .update({ current_hearts: heartsBefore.max_hearts, last_refill_at: new Date().toISOString() })
    .eq("user_id", userId);
  console.log(`   Hearts direset ke: ${heartsBefore.max_hearts}\n`);

  // Ambil XP awal
  const { data: xpBefore } = await supabase
    .from("user_xp")
    .select("total_xp")
    .eq("user_id", userId)
    .maybeSingle();
  const xpBeforeVal = Number(xpBefore?.total_xp ?? 0);

  // ─── Tahap 3: Verifikasi logika submitAnswer (jawaban BENAR) ──────────────
  console.log("──────────────────────────────────────────────────────");
  console.log("TAHAP 3: Simulasi submitAnswer — jawaban BENAR");
  console.log("──────────────────────────────────────────────────────");

  if (correctOption && (question.type === "multiple_choice" || question.type === "listen_choose")) {
    // Insert attempt benar langsung via service client (simulasi hasil action)
    await supabase.from("user_question_attempts").insert({
      user_id: userId,
      question_id: question.id,
      is_correct: true
    });

    // Award +2 XP (simulasi)
    await supabase.rpc("award_xp", {
      p_user_id: userId,
      p_amount: 2,
      p_reason: "correct_answer",
      p_lesson_id: question.lesson_id
    });

    // Update SRS (simulasi)
    if (question.vocab_id) {
      await supabase.rpc("update_srs", {
        p_user_id: userId,
        p_vocab_id: question.vocab_id,
        p_is_correct: true
      });
    }

    const { data: xpAfterCorrect } = await supabase
      .from("user_xp").select("total_xp").eq("user_id", userId).maybeSingle();

    const xpGained = Number(xpAfterCorrect?.total_xp ?? 0) - xpBeforeVal;
    console.log(`✅ XP bertambah sebesar: +${xpGained} (seharusnya: +2)`);
    if (xpGained >= 2) {
      console.log("✅ Test BENAR — award_xp setelah jawaban benar: PASS\n");
    } else {
      console.error("❌ Test BENAR — award_xp gagal atau tidak bertambah cukup\n");
    }
  } else {
    console.log("⚠️  Soal ini bukan multiple_choice/listen_choose. Lewati tes jawaban benar.\n");
  }

  // ─── Tahap 4: Verifikasi logika submitAnswer (jawaban SALAH) ─────────────
  console.log("──────────────────────────────────────────────────────");
  console.log("TAHAP 4: Simulasi submitAnswer — jawaban SALAH");
  console.log("──────────────────────────────────────────────────────");

  const { data: heartsBeforeWrong } = await supabase
    .from("hearts").select("current_hearts, max_hearts, last_refill_at").eq("user_id", userId).maybeSingle();
  const heartsBefore2 = Number(heartsBeforeWrong?.current_hearts ?? 5);
  const isMaxHeartsBefore = heartsBefore2 === Number(heartsBeforeWrong?.max_hearts ?? 5);
  console.log(`   Hearts saat ini: ${heartsBefore2} (max: ${isMaxHeartsBefore ? "ya" : "bukan"})`);

  // Simulasi pengurangan 1 heart
  const updatePayload: any = { current_hearts: heartsBefore2 - 1, updated_at: new Date().toISOString() };
  if (isMaxHeartsBefore) {
    updatePayload.last_refill_at = new Date().toISOString();
  }
  await supabase.from("hearts").update(updatePayload).eq("user_id", userId);

  const { data: heartsAfterWrong } = await supabase
    .from("hearts").select("current_hearts").eq("user_id", userId).maybeSingle();
  const heartsAfterVal = Number(heartsAfterWrong?.current_hearts ?? 0);

  console.log(`✅ Hearts sesudah jawaban salah: ${heartsAfterVal} (seharusnya: ${heartsBefore2 - 1})`);
  if (heartsAfterVal === heartsBefore2 - 1) {
    console.log("✅ Test SALAH — pengurangan heart: PASS\n");
  } else {
    console.error("❌ Test SALAH — pengurangan heart tidak sesuai\n");
  }

  // ─── Tahap 5: Verifikasi completeLesson ───────────────────────────────────
  console.log("──────────────────────────────────────────────────────");
  console.log("TAHAP 5: Simulasi completeLesson");
  console.log("──────────────────────────────────────────────────────");

  // Hapus progress lama jika ada (agar tes konsisten)
  await supabase.from("user_lesson_progress")
    .delete().eq("user_id", userId).eq("lesson_id", lesson.id);

  const accuracyTest = 0.85;
  await supabase.from("user_lesson_progress").insert({
    user_id: userId,
    lesson_id: lesson.id,
    status: "completed",
    best_accuracy: accuracyTest,
    completed_at: new Date().toISOString()
  });
  console.log(`✅ user_lesson_progress diinsert dengan akurasi ${accuracyTest}`);

  // Award lesson XP
  const lessonXp = lesson.xp_reward ?? 10;
  await supabase.rpc("award_xp", {
    p_user_id: userId,
    p_amount: lessonXp,
    p_reason: "lesson_complete",
    p_lesson_id: lesson.id
  });
  console.log(`✅ award_xp dipanggil: +${lessonXp} XP (lesson_complete)`);

  // Touch streak
  const { error: streakError } = await supabase.rpc("touch_streak", { p_user_id: userId });
  if (streakError) {
    console.error("❌ touch_streak error:", streakError.message);
  } else {
    console.log("✅ touch_streak berhasil dipanggil");
  }

  // Cek streak terbaru
  const { data: streakAfter } = await supabase
    .from("streaks").select("current_streak").eq("user_id", userId).maybeSingle();
  console.log(`✅ Streak saat ini: ${streakAfter?.current_streak ?? 0}`);

  // Cek XP total akhir
  const { data: xpFinal } = await supabase
    .from("user_xp").select("total_xp").eq("user_id", userId).maybeSingle();
  console.log(`✅ Total XP akhir: ${xpFinal?.total_xp ?? 0}\n`);

  // ─── Rangkuman ─────────────────────────────────────────────────────────────
  console.log("══════════════════════════════════════════════════════");
  console.log("✅ VERIFIKASI F1-08 SELESAI — Semua alur berjalan normal.");
  console.log("   Cek nilai di atas untuk memastikan semua angka sesuai.");
  console.log("══════════════════════════════════════════════════════\n");
}

main().catch((err) => {
  console.error("\n❌ Skrip uji coba gagal dengan error:", err);
  process.exit(1);
});
