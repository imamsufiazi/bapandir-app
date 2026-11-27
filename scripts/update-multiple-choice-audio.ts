import { loadEnvConfig } from "@next/env";

// Load environment variables
loadEnvConfig(process.cwd());

async function main() {
  console.log("🔄 [Updater] Updating multiple_choice questions to link audio_id...");

  const { createServiceClient } = await import("../lib/supabase/server");
  const supabase = createServiceClient();

  // 1. Fetch all multiple_choice questions that have a vocab_id but currently no audio_id
  const { data: questions, error: qError } = await supabase
    .from("questions")
    .select("id, vocab_id")
    .eq("type", "multiple_choice")
    .is("audio_id", null)
    .not("vocab_id", "is", null);

  if (qError) {
    console.error("❌ [Updater] Error fetching questions:", qError.message);
    return;
  }

  console.log(
    `ℹ️ [Updater] Found ${questions?.length || 0} multiple_choice questions without audio.`,
  );

  if (!questions || questions.length === 0) {
    console.log("✅ [Updater] No questions need updating.");
    return;
  }

  let updatedCount = 0;

  for (const q of questions) {
    if (!q.vocab_id) continue;

    // Find audio asset for this vocab_id
    const { data: audioAsset, error: aError } = await supabase
      .from("audio_assets")
      .select("id, storage_path")
      .eq("vocab_id", q.vocab_id)
      .eq("source", "ai_tts")
      .maybeSingle();

    if (aError) {
      console.warn(`⚠️ [Updater] Error fetching audio for vocab ${q.vocab_id}:`, aError.message);
      continue;
    }

    if (audioAsset) {
      const { error: uError } = await supabase
        .from("questions")
        .update({ audio_id: audioAsset.id })
        .eq("id", q.id);

      if (uError) {
        console.error(`❌ [Updater] Error linking audio to question ${q.id}:`, uError.message);
      } else {
        console.log(
          `   ├─ Linked audio_id ${audioAsset.id} to question ${q.id} (vocab_id: ${q.vocab_id})`,
        );
        updatedCount++;
      }
    }
  }

  console.log(
    `🎉 [Updater] Successfully linked audio to ${updatedCount} multiple_choice questions!`,
  );
}

main().catch((err) => {
  console.error("❌ [Updater] Script failed:", err);
  process.exit(1);
});
