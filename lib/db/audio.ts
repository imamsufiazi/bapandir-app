import { createServiceClient } from "@/lib/supabase/server";
import { generateTTS } from "@/lib/ai/gemini";
import { env } from "@/lib/utils/env";
import { AudioSource, ValidationStatus } from "@/types";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// In-memory mock database for fallback
const mockAudioDb = new Map<string, AudioAsset>();

/**
 * Interface representing a database record from public.audio_assets
 */
export interface AudioAsset {
  id: string;
  vocab_id: string | null;
  question_id: string | null;
  storage_path: string;
  source: AudioSource;
  ai_model: string | null;
  voice_id: string | null;
  duration_ms: number | null;
  validation_status: ValidationStatus;
  validated_by: string | null;
  validated_at: string | null;
  created_at: string;
}

/**
 * Helper to check if Supabase is in mock mode or unconfigured
 */
function isSupabaseConfigured(): boolean {
  return (
    !!env.NEXT_PUBLIC_SUPABASE_URL &&
    !env.NEXT_PUBLIC_SUPABASE_URL.includes("your-project-id") &&
    !!env.SUPABASE_SERVICE_ROLE_KEY &&
    !env.SUPABASE_SERVICE_ROLE_KEY.includes("dummy-service-role-key")
  );
}

/**
 * Fetch an existing audio asset by vocabulary ID (acts as cache retrieval).
 *
 * @param vocabId The UUID of the vocabulary item
 */
export async function getAudioAssetByVocabId(vocabId: string): Promise<AudioAsset | null> {
  if (!isSupabaseConfigured()) {
    console.warn(`⚠️ [Supabase DB Mock] Fetching mock audio asset for vocabId="${vocabId}"`);
    return mockAudioDb.get(vocabId) || null;
  }

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("audio_assets")
      .select("*")
      .eq("vocab_id", vocabId)
      .maybeSingle();

    if (error) throw error;
    return data as AudioAsset | null;
  } catch (err) {
    console.warn(
      `⚠️ [Supabase DB Fallback] Failed to fetch from real Supabase. Falling back to mock. Reason:`,
      (err as Error).message,
    );
    return mockAudioDb.get(vocabId) || null;
  }
}

/**
 * Counts the number of AI TTS audio assets generated today to enforce the daily budget.
 * Assumes UTC day boundaries for counting.
 *
 * @param limit The daily budget limit
 * @returns boolean true if the daily limit has been reached/exceeded
 */
export async function checkDailyTTSBudgetExceeded(limit: number): Promise<boolean> {
  if (!isSupabaseConfigured()) {
    const generatedToday = Array.from(mockAudioDb.values()).filter(
      (asset) =>
        asset.source === "ai_tts" &&
        new Date(asset.created_at).getTime() >= new Date().setUTCHours(0, 0, 0, 0),
    ).length;
    console.log(`[TTS Budget Checker Mock] Generated today: ${generatedToday}/${limit}`);
    return generatedToday >= limit;
  }

  try {
    const supabase = createServiceClient();
    const startOfUtcDay = new Date();
    startOfUtcDay.setUTCHours(0, 0, 0, 0);

    const { count, error } = await supabase
      .from("audio_assets")
      .select("*", { count: "exact", head: true })
      .eq("source", "ai_tts")
      .gte("created_at", startOfUtcDay.toISOString());

    if (error) throw error;

    const generatedToday = count ?? 0;
    console.log(`[TTS Budget Checker] Generated today: ${generatedToday}/${limit}`);
    return generatedToday >= limit;
  } catch (err) {
    console.warn(
      `⚠️ [Supabase DB Fallback] Failed to check budget from real Supabase. Falling back to mock. Reason:`,
      (err as Error).message,
    );
    const generatedToday = Array.from(mockAudioDb.values()).filter(
      (asset) =>
        asset.source === "ai_tts" &&
        new Date(asset.created_at).getTime() >= new Date().setUTCHours(0, 0, 0, 0),
    ).length;
    return generatedToday >= limit;
  }
}

/**
 * Uploads a raw audio buffer to the private Supabase Storage bucket.
 * Fallback: Writes to local filesystem in `scratch/mock_storage` if Supabase fails.
 *
 * @param storagePath Path where the file will be saved inside the bucket
 * @param audioBuffer The WAV binary audio data
 */
export async function uploadAudioToStorage(
  storagePath: string,
  audioBuffer: Buffer,
): Promise<string> {
  if (!isSupabaseConfigured()) {
    return saveToMockLocalStorage(storagePath, audioBuffer);
  }

  try {
    const supabase = createServiceClient();
    const bucketName = env.SUPABASE_AUDIO_BUCKET || "audio";

    const { data, error } = await supabase.storage
      .from(bucketName)
      .upload(storagePath, audioBuffer, {
        contentType: "audio/wav",
        upsert: true,
      });

    if (error) throw error;
    console.log(`[Storage] Uploaded audio file to bucket "${bucketName}" at path "${storagePath}"`);
    return data.path;
  } catch (err) {
    console.warn(
      `⚠️ [Supabase Storage Fallback] Failed to upload to real Supabase Storage. Falling back to mock local storage. Reason:`,
      (err as Error).message,
    );
    return saveToMockLocalStorage(storagePath, audioBuffer);
  }
}

/**
 * Helper to save audio buffer to local scratch directory to mock Supabase Storage
 */
function saveToMockLocalStorage(storagePath: string, audioBuffer: Buffer): string {
  const localDir = path.resolve(process.cwd(), "scratch", "mock_storage");
  const localFilePath = path.join(localDir, storagePath);

  // Ensure target directory exists
  fs.mkdirSync(path.dirname(localFilePath), { recursive: true });
  fs.writeFileSync(localFilePath, audioBuffer);

  console.log(`[Mock Local Storage] Saved audio file to local path: "${localFilePath}"`);
  return storagePath;
}

/**
 * Orchestrator to generate and store TTS audio for a specific vocabulary word.
 * Employs aggressive caching to prevent regenerating existing audio assets,
 * and enforces the strict daily budget limits.
 *
 * @param vocabId The UUID of the vocabulary item
 * @param text The Banjar text to synthesize
 */
export async function createAudioForVocab(vocabId: string, text: string): Promise<AudioAsset> {
  console.log(`[TTS Pipeline] Starting pipeline for vocabId="${vocabId}", text="${text}"`);

  // 1. Aggressive Caching Check
  const cachedAsset = await getAudioAssetByVocabId(vocabId);
  if (cachedAsset) {
    console.log(
      `[TTS Cache HIT] Existing audio asset found for vocabId="${vocabId}". skipping generation.`,
    );
    return cachedAsset;
  }

  // 2. Budget Limit Check
  const limit = env.GEMINI_DAILY_TTS_BUDGET || 100;
  const isBudgetExceeded = await checkDailyTTSBudgetExceeded(limit);
  if (isBudgetExceeded) {
    const errorMsg = `❌ [TTS Budget EXCEEDED] Daily limit of ${limit} audio generations reached.`;
    console.error(errorMsg);
    throw new Error(errorMsg);
  }

  // 3. Generate Audio WAV Buffer
  const audioBuffer = await generateTTS(text);

  // 4. Upload to Private Storage
  const storagePath = `tts/${vocabId}.wav`;
  await uploadAudioToStorage(storagePath, audioBuffer);

  // 5. Insert Record into public.audio_assets
  if (!isSupabaseConfigured()) {
    const mockAsset: AudioAsset = {
      id: crypto.randomUUID(),
      vocab_id: vocabId,
      question_id: null,
      storage_path: storagePath,
      source: "ai_tts",
      ai_model: env.GEMINI_TTS_MODEL || "gemini-2.0-flash",
      voice_id: "Aoede",
      duration_ms: null,
      validation_status: "ai_generated",
      validated_by: null,
      validated_at: null,
      created_at: new Date().toISOString(),
    };
    mockAudioDb.set(vocabId, mockAsset);
    console.log(`[TTS Database Mock] Registered mock audio asset in memory: id="${mockAsset.id}"`);
    return mockAsset;
  }

  try {
    const supabase = createServiceClient();
    const { data, error } = await supabase
      .from("audio_assets")
      .insert({
        vocab_id: vocabId,
        storage_path: storagePath,
        source: "ai_tts",
        ai_model: env.GEMINI_TTS_MODEL || "gemini-2.0-flash",
        voice_id: "Aoede",
        duration_ms: null,
        validation_status: "ai_generated",
      })
      .select()
      .single();

    if (error) throw error;
    console.log(`[TTS Database] Registered audio asset record in DB: id="${data.id}"`);
    return data as AudioAsset;
  } catch (err) {
    console.warn(
      `⚠️ [Supabase DB Fallback] Failed to save to real database. Falling back to mock. Reason:`,
      (err as Error).message,
    );
    const mockAsset: AudioAsset = {
      id: crypto.randomUUID(),
      vocab_id: vocabId,
      question_id: null,
      storage_path: storagePath,
      source: "ai_tts",
      ai_model: env.GEMINI_TTS_MODEL || "gemini-2.0-flash",
      voice_id: "Aoede",
      duration_ms: null,
      validation_status: "ai_generated",
      validated_by: null,
      validated_at: null,
      created_at: new Date().toISOString(),
    };
    mockAudioDb.set(vocabId, mockAsset);
    return mockAsset;
  }
}
