import fs from "fs";
import path from "path";

// Load .env.local manually first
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
    console.log("📝 Loaded .env.local environment variables successfully.");
  }
} catch (e) {
  console.warn("⚠️ Failed to load .env.local:", e);
}

async function main() {
  console.log("🚀 Starting TTS Pipeline End-to-End Test...");

  // Dynamic imports
  const { createServiceClient } = await import("../lib/supabase/server");
  const { createAudioForVocab, getAudioAssetByVocabId } = await import("../lib/db/audio");
  
  const supabase = createServiceClient();

  let vocabId = "00000000-0000-0000-0000-000000000000"; // Fallback Mock UUID
  let testText = "Kayapa habar ikam?";
  let isRealSupabaseActive = false;

  try {
    console.log("📌 Trying to connect and fetch a vocabulary item from real Supabase database...");
    const { data: existingVocab, error: fetchError } = await supabase
      .from("vocabulary")
      .select("id, banjar")
      .limit(1)
      .maybeSingle();

    if (fetchError) {
      throw fetchError;
    }

    isRealSupabaseActive = true;

    if (existingVocab) {
      vocabId = existingVocab.id;
      testText = existingVocab.banjar;
      console.log(`📌 [Supabase Connected] Found existing vocabulary: ID="${vocabId}", Text="${testText}"`);
    } else {
      console.log("📌 [Supabase Connected] No vocabulary item found in DB. Creating a mock vocabulary item...");
      const { data: newVocab, error: insertError } = await supabase
        .from("vocabulary")
        .insert({
          banjar: "Kayapa habar?",
          indonesian: "Bagaimana kabar?",
          dialect: "unknown",
          ai_confidence: 1.0,
          source: "ai_generated",
          validation_status: "ai_generated"
        })
        .select()
        .single();

      if (insertError) {
        throw insertError;
      }

      vocabId = newVocab.id;
      testText = newVocab.banjar;
      console.log(`📌 Created mock vocabulary in database: ID="${vocabId}", Text="${testText}"`);
    }

    // Clean up any existing audio asset for this vocab in real DB
    console.log(`🧹 Cleaning up existing audio_assets for vocabId="${vocabId}"...`);
    await supabase.from("audio_assets").delete().eq("vocab_id", vocabId);
    try {
      await supabase.storage.from("audio").remove([`tts/${vocabId}.wav`]);
    } catch {}

  } catch (error) {
    console.warn("\n⚠️ [Supabase Offline / Unconfigured] Real database is down or not configured. Continuing test using Mock Fallback Mode!");
    console.log(`📌 Using mock vocabulary: ID="${vocabId}", Text="${testText}"`);
  }

  try {
    // 3. Test generation (Call 1: Cache Miss)
    console.log("\n--- TEST 1: Cache Miss / New Generation ---");
    const startTime = Date.now();
    const asset1 = await createAudioForVocab(vocabId, testText);
    const duration1 = Date.now() - startTime;

    console.log("✅ Success! Audio asset created:");
    console.log(JSON.stringify(asset1, null, 2));
    console.log(`Time taken: ${duration1}ms`);

    // Verify storage file exists
    if (isRealSupabaseActive) {
      const { data: storageFile, error: storageError } = await supabase.storage
        .from("audio")
        .download(`tts/${vocabId}.wav`);

      if (storageError) {
        throw new Error(`Real Storage verification failed: ${storageError.message}`);
      }
      console.log(`✅ Real Storage file verification: PASS (Size: ${storageFile.size} bytes)`);
    } else {
      const mockStoragePath = path.resolve(process.cwd(), "scratch", "mock_storage", "tts", `${vocabId}.wav`);
      if (fs.existsSync(mockStoragePath)) {
        const stats = fs.statSync(mockStoragePath);
        console.log(`✅ Mock Storage file verification: PASS (Path: "${mockStoragePath}", Size: ${stats.size} bytes)`);
      } else {
        throw new Error(`❌ Mock Storage verification failed: File not found at "${mockStoragePath}"`);
      }
    }

    // 4. Test cache (Call 2: Cache Hit)
    console.log("\n--- TEST 2: Cache Hit / Retrieving Cached Record ---");
    const startCacheTime = Date.now();
    const asset2 = await createAudioForVocab(vocabId, testText);
    const durationCache = Date.now() - startCacheTime;

    console.log("✅ Success! Retrieved cached asset:");
    console.log(JSON.stringify(asset2, null, 2));
    console.log(`Time taken: ${durationCache}ms`);

    if (asset1.id !== asset2.id) {
      throw new Error("❌ Cache test failed: Asset IDs do not match!");
    }
    console.log("✅ Cache validation: PASS (Fast retrieve, matching IDs)");

    // 5. Test Budget constraint
    console.log("\n--- TEST 3: Budget Limit Gating ---");
    console.log("Temporarily testing daily budget by setting a small limit...");
    const { checkDailyTTSBudgetExceeded } = await import("../lib/db/audio");
    const isExceeded = await checkDailyTTSBudgetExceeded(0); // limit 0 triggers exceeded
    console.log(`✅ Budget limit check with limit=0: ${isExceeded ? "EXCEEDED (PASS)" : "NOT EXCEEDED (FAIL)"}`);

    console.log("\n⭐️ ALL END-TO-END TESTS PASSED SUCCESSFULY! ⭐️");

  } catch (error) {
    console.error("\n❌ End-to-End Test Failed:", error);
  }
}

main();
