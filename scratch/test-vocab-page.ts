import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function test() {
  console.log("Starting vocabulary page test with loadEnvConfig and createServiceClient...");
  try {
    const { createServiceClient } = await import("../lib/supabase/server");
    const { env } = await import("../lib/utils/env");

    const supabase = createServiceClient();
    console.log("ServiceClient initialized successfully.");

    console.log("Fetching vocabulary data...");
    const { data, error } = await supabase
      .from("vocabulary")
      .select(`
        *,
        audio_assets (
          id,
          storage_path,
          validation_status
        )
      `)
      .neq("validation_status", "rejected")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching vocabulary:", error);
      return;
    }

    console.log(`Fetched ${data?.length || 0} records.`);
    if (!data || data.length === 0) {
      console.log("No records found.");
      return;
    }

    console.log("First record keys:", Object.keys(data[0]));
    console.log("First record data:", JSON.stringify(data[0], null, 2));

    // Test the exact deduplication loop
    console.log("Testing deduplication loop...");
    const uniqueVocabs = new Map<string, any>();
    data.forEach((vocab: any) => {
      if (!vocab.banjar) {
        console.warn(`WARNING: Record ID ${vocab.id} is missing 'banjar' field!`, vocab);
        return;
      }
      const key = vocab.banjar.toLowerCase().trim();
      if (!uniqueVocabs.has(key)) {
        uniqueVocabs.set(key, vocab);
      }
    });

    const deduplicatedData = Array.from(uniqueVocabs.values());
    console.log(`Deduplicated: ${data.length} -> ${deduplicatedData.length}`);

    // Check signed URL generation
    const vocab = deduplicatedData[0];
    const audioAsset = vocab.audio_assets && vocab.audio_assets.length > 0 ? vocab.audio_assets[0] : null;
    if (audioAsset) {
      console.log(`Generating signed URL for path: ${audioAsset.storage_path} in bucket: ${env.SUPABASE_AUDIO_BUCKET}`);
      const { data: signedData, error: signedError } = await supabase
        .storage
        .from(env.SUPABASE_AUDIO_BUCKET)
        .createSignedUrl(audioAsset.storage_path, env.SIGNED_URL_TTL_SECONDS);

      if (signedError) {
        console.error("Signed URL error:", signedError);
      } else {
        console.log("Signed URL generated:", signedData?.signedUrl);
      }
    } else {
      console.log("No audio asset on the first vocabulary item.");
    }
  } catch (err) {
    console.error("CRITICAL ERROR in test execution:", err);
  }
}

test();
