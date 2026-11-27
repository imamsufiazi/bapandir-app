import React from "react";
import { BookOpen } from "lucide-react";
import { createServerClient } from "@/lib/supabase/server";
import { env } from "@/lib/utils/env";
import { VocabularyList } from "@/components/validation";
import { Vocabulary, ValidationStatus } from "@/types";

export default async function VocabularyPage() {
  const supabase = await createServerClient();

  // Fetch vocabulary and their associated audio assets in a single query
  const { data, error } = await supabase
    .from("vocabulary")
    .select(
      `
      *,
      audio_assets (
        id,
        storage_path,
        validation_status
      )
    `,
    )
    .neq("validation_status", "rejected")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Gagal mengambil data kosakata:", error);
  }

  // Cast the raw joined data to a precise type for TS strict mode and ESLint
  const rawData = (data || []) as unknown as (Vocabulary & {
    audio_assets: {
      id: string;
      storage_path: string;
      validation_status: ValidationStatus;
    }[];
  })[];

  // Deduplicate rawData by word_id (Banjar word) to prevent displaying duplicates
  const uniqueVocabs = new Map<string, (typeof rawData)[0]>();
  rawData.forEach((vocab) => {
    if (!vocab.banjar) return;
    const key = vocab.banjar.toLowerCase().trim();
    if (!uniqueVocabs.has(key)) {
      uniqueVocabs.set(key, vocab);
    }
  });
  const deduplicatedData = Array.from(uniqueVocabs.values());

  // Pre-fetch signed URLs for vocabulary audio assets concurrently on the server
  const vocabList = await Promise.all(
    deduplicatedData.map(async (vocab) => {
      const audioAsset =
        vocab.audio_assets && vocab.audio_assets.length > 0 ? vocab.audio_assets[0] : null;
      let audioUrl: string | null = null;

      if (audioAsset) {
        try {
          const { data: signedData, error: signedError } = await supabase.storage
            .from(env.SUPABASE_AUDIO_BUCKET)
            .createSignedUrl(audioAsset.storage_path, env.SIGNED_URL_TTL_SECONDS);

          if (!signedError && signedData) {
            audioUrl = signedData.signedUrl;
          }
        } catch (err) {
          console.error(`⚠️ Gagal generate signed URL untuk vocab ${vocab.id}:`, err);
        }
      }

      return {
        ...vocab,
        audio_url: audioUrl,
        audio_validation_status: audioAsset
          ? (audioAsset.validation_status as ValidationStatus)
          : null,
      };
    }),
  );

  return (
    <div className="p-4 sm:p-6 space-y-5 max-w-4xl mx-auto pb-12">
      {/* Header Section */}
      <div className="space-y-1.5 text-center sm:text-left">
        <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 flex items-center justify-center sm:justify-start gap-2 tracking-wide">
          <BookOpen className="w-6 h-6 text-amber-500 shrink-0" />
          <span>Kamus Kosakata Banjar</span>
        </h1>
        <p className="text-[11px] sm:text-xs font-semibold text-slate-500 dark:text-slate-400 max-w-xl leading-relaxed">
          Pelajari kosakata bahasa Banjar lengkap dengan transparansi status validasi kecerdasan
          buatan (Gemini AI) dan penutur asli.
        </p>
      </div>

      {/* Main interactive search and filter list */}
      <VocabularyList initialVocabs={vocabList} />
    </div>
  );
}
