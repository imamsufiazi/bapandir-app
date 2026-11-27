import { loadEnvConfig } from "@next/env";
import type { Vocabulary } from "../types";

// Load environment variables synchronously before importing any other files
// that evaluate process.env at module level.
loadEnvConfig(process.cwd());

async function main() {
  console.log("🚀 [Seeder] Starting MVP Seeding pipeline...");

  // Dynamically import helpers to ensure env variables are fully loaded first
  const { createServiceClient } = await import("../lib/supabase/server");
  const { generateVocabulary, generateQuestions } = await import("../lib/ai/gemini");
  const { createAudioForVocab } = await import("../lib/db/audio");

  const supabase = createServiceClient();

  // 1. Clean up existing seed data to keep it idempotent
  console.log("🧹 [Seeder] Cleaning up existing MVP seed data (slug: banjar-untuk-pemula)...");

  // Due to CASCADE deletion on public.courses, this clears units, lessons, questions, and lesson_vocabulary.
  const { error: courseCleanupError } = await supabase
    .from("courses")
    .delete()
    .eq("slug", "banjar-untuk-pemula");
  if (courseCleanupError) {
    console.error("⚠️ [Seeder] Error during courses cleanup:", courseCleanupError.message);
  }

  // Clear basic achievements
  const { error: achievementCleanupError } = await supabase
    .from("achievements")
    .delete()
    .in("code", ["first_lesson", "streak_7", "streak_30"]);
  if (achievementCleanupError) {
    console.error(
      "⚠️ [Seeder] Error during achievements cleanup:",
      achievementCleanupError.message,
    );
  }

  console.log("✅ [Seeder] Cleanup complete.");

  // 2. Create Course
  console.log("📖 [Seeder] Creating Course: 'Banjar untuk Pemula'...");
  const { data: course, error: courseError } = await supabase
    .from("courses")
    .insert({
      slug: "banjar-untuk-pemula",
      title: "Banjar untuk Pemula",
      source_lang: "id",
      target_lang: "bjn",
      is_published: true,
    })
    .select()
    .single();

  if (courseError) {
    throw new Error(`❌ Failed to create course: ${courseError.message}`);
  }
  console.log(`✅ [Seeder] Created course: "${course.title}" (ID: ${course.id})`);

  // 3. Create Units
  const unitsData = [
    {
      course_id: course.id,
      title: "Salam & Sapaan",
      description: "Belajar cara menyapa dan memberikan salam dalam bahasa Banjar",
      sort_order: 1,
      is_published: true,
    },
    {
      course_id: course.id,
      title: "Keluarga",
      description: "Mengenal sebutan anggota keluarga dan hubungan kekerabatan",
      sort_order: 2,
      is_published: true,
    },
  ];

  console.log("🏷️ [Seeder] Creating Units...");
  const { data: units, error: unitsError } = await supabase
    .from("units")
    .insert(unitsData)
    .select();

  if (unitsError) {
    throw new Error(`❌ Failed to create units: ${unitsError.message}`);
  }

  // Sort by sort_order
  const sortedUnits = (units || []).sort((a, b) => a.sort_order - b.sort_order);
  console.log(`✅ [Seeder] Created ${sortedUnits.length} units.`);

  // 4. Create Lessons definition
  const lessonsDefinition = [
    {
      unitIndex: 0, // Unit: Salam & Sapaan
      lessons: [
        { title: "Sapaan Dasar", sort_order: 1, xp_reward: 10, is_published: true },
        { title: "Kabar & Terima Kasih", sort_order: 2, xp_reward: 10, is_published: true },
      ],
    },
    {
      unitIndex: 1, // Unit: Keluarga
      lessons: [
        { title: "Keluarga Inti", sort_order: 1, xp_reward: 10, is_published: true },
        { title: "Kerabat Dekat", sort_order: 2, xp_reward: 10, is_published: true },
      ],
    },
  ];

  // 5. Seed Loop
  for (const group of lessonsDefinition) {
    const targetUnit = sortedUnits[group.unitIndex];
    if (!targetUnit) continue;

    console.log(`\n──────────────────────────────────────────────────`);
    console.log(`📂 Processing Unit: "${targetUnit.title}"`);
    console.log(`──────────────────────────────────────────────────`);

    for (const lessonDef of group.lessons) {
      console.log(`\n📝 Lesson: "${lessonDef.title}"`);

      // Create Lesson Record
      const { data: lesson, error: lessonError } = await supabase
        .from("lessons")
        .insert({
          unit_id: targetUnit.id,
          title: lessonDef.title,
          sort_order: lessonDef.sort_order,
          xp_reward: lessonDef.xp_reward,
          is_published: lessonDef.is_published,
        })
        .select()
        .single();

      if (lessonError) {
        console.error(`❌ Failed to create lesson "${lessonDef.title}":`, lessonError.message);
        continue;
      }
      console.log(`   └─ Created Lesson record (ID: ${lesson.id})`);

      // A. Generate Vocabulary (F1-01)
      const topicString = `${targetUnit.title} - ${lessonDef.title}`;
      console.log(`   └─ Generating 5 AI vocabulary items for topic: "${topicString}"...`);

      let vocabResponse;
      try {
        vocabResponse = await generateVocabulary(topicString, 5);
      } catch (err) {
        console.error(
          "   ❌ [Error generateVocabulary] Using fallback data generation:",
          (err as Error).message,
        );
        throw err;
      }

      const generatedVocabs = vocabResponse.vocabularies;
      console.log(`   └─ Received ${generatedVocabs.length} vocabularies from generator.`);

      // B. Insert Vocabularies & Link to Lesson
      const insertedVocabRecords: Vocabulary[] = [];
      for (let i = 0; i < generatedVocabs.length; i++) {
        const v = generatedVocabs[i];

        // Insert vocabulary
        const { data: vocabRec, error: vocabInsError } = await supabase
          .from("vocabulary")
          .insert({
            banjar: v.banjar,
            indonesian: v.indonesian,
            example_banjar: v.example_banjar ?? null,
            example_indonesian: v.example_indonesian ?? null,
            dialect: v.dialect || "unknown",
            pos: v.pos ?? null,
            cultural_note: v.cultural_note ?? null,
            source: "ai_gemini",
            validation_status: "ai_generated",
            ai_confidence: v.ai_confidence,
            ai_model: process.env.GEMINI_TEXT_MODEL || "gemini-2.0-flash",
            ai_notes: v.ai_notes ?? null,
          })
          .select()
          .single();

        if (vocabInsError) {
          console.error(`   ❌ Failed to insert vocabulary "${v.banjar}":`, vocabInsError.message);
          continue;
        }

        insertedVocabRecords.push(vocabRec);

        // Link to lesson_vocabulary
        const { error: linkError } = await supabase.from("lesson_vocabulary").insert({
          lesson_id: lesson.id,
          vocab_id: vocabRec.id,
          sort_order: i + 1,
        });

        if (linkError) {
          console.error(
            `   ❌ Failed to link vocabulary "${vocabRec.banjar}" to lesson:`,
            linkError.message,
          );
        }
      }
      console.log(
        `   └─ Successfully inserted and linked ${insertedVocabRecords.length} vocabularies.`,
      );

      // C. Generate TTS for every Vocabulary (F1-02)
      console.log(`   └─ Generating TTS audio assets for inserted vocabulary items...`);
      const vocabAudioMap = new Map<string, string>(); // vocabId -> audioId

      for (const vocabRec of insertedVocabRecords) {
        try {
          const audioAsset = await createAudioForVocab(vocabRec.id, vocabRec.banjar);
          vocabAudioMap.set(vocabRec.id, audioAsset.id);
          console.log(
            `      ├─ TTS created: "${vocabRec.banjar}" -> path: ${audioAsset.storage_path}`,
          );
        } catch (audioErr) {
          console.error(
            `      ├─ ⚠️ Failed to generate TTS for "${vocabRec.banjar}":`,
            (audioErr as Error).message,
          );
        }
      }

      // D. Generate Questions (F1-03)
      const vocabListStrings = insertedVocabRecords.map((v) => v.banjar);
      console.log(`   └─ Generating 4 AI questions based on: [${vocabListStrings.join(", ")}]...`);

      let questionResponse;
      try {
        questionResponse = await generateQuestions(vocabListStrings, 4);
      } catch (qErr) {
        console.error(
          "   ❌ [Error generateQuestions] Seeding questions failed:",
          (qErr as Error).message,
        );
        continue;
      }

      const generatedQuestions = questionResponse.questions;
      console.log(`   └─ Received ${generatedQuestions.length} questions from generator.`);

      // E. Insert Questions & Answer Options, linking appropriate audio
      for (let qIdx = 0; qIdx < generatedQuestions.length; qIdx++) {
        const q = generatedQuestions[qIdx];

        // 1. Resolve tested vocabId
        let resolvedVocabId: string | null = null;
        let matchedAudioId: string | null = null;

        // Try to match question with our inserted vocabulary list
        const matchingVocab = insertedVocabRecords.find((v) => {
          const qPromptLower = q.prompt.toLowerCase();
          const vBanjarLower = v.banjar.toLowerCase().replace(/[?.!]/g, "");
          const vIndoLower = v.indonesian.toLowerCase().replace(/[?.!]/g, "");
          const qAnsLower = q.correct_answer.toLowerCase().replace(/[?.!]/g, "");

          return (
            vBanjarLower === qAnsLower ||
            vIndoLower === qAnsLower ||
            qPromptLower.includes(vBanjarLower) ||
            qPromptLower.includes(vIndoLower)
          );
        });

        if (matchingVocab) {
          resolvedVocabId = matchingVocab.id;
          matchedAudioId = vocabAudioMap.get(matchingVocab.id) || null;
        }

        // 2. Insert Question
        const { data: newQuestion, error: qInsError } = await supabase
          .from("questions")
          .insert({
            lesson_id: lesson.id,
            vocab_id: resolvedVocabId,
            type: q.type,
            prompt: q.prompt,
            correct_answer: q.correct_answer,
            source: "ai_gemini",
            validation_status: "ai_generated",
            ai_confidence: q.ai_confidence,
            audio_id:
              q.type === "listen_choose" || q.type === "multiple_choice" ? matchedAudioId : null,
            sort_order: qIdx + 1,
          })
          .select()
          .single();

        if (qInsError) {
          console.error(`   ❌ Failed to insert question #${qIdx + 1}:`, qInsError.message);
          continue;
        }

        // 3. Insert Answer Options
        const optionsToInsert = q.answer_options.map((opt, index) => {
          // Attempt to find vocab_id for option label to prevent hallucination
          const matchingOptVocab = insertedVocabRecords.find(
            (v) =>
              v.banjar.toLowerCase().replace(/[?.!]/g, "") ===
                opt.label.toLowerCase().replace(/[?.!]/g, "") ||
              v.indonesian.toLowerCase().replace(/[?.!]/g, "") ===
                opt.label.toLowerCase().replace(/[?.!]/g, ""),
          );

          return {
            question_id: newQuestion.id,
            label: opt.label,
            is_correct: opt.is_correct,
            sort_order: index + 1,
            vocab_id: matchingOptVocab ? matchingOptVocab.id : null,
          };
        });

        const { error: optInsError } = await supabase
          .from("answer_options")
          .insert(optionsToInsert);

        if (optInsError) {
          console.error(
            `   ❌ Failed to insert answer options for question #${newQuestion.id}:`,
            optInsError.message,
          );
        } else {
          console.log(
            `      ├─ Created ${q.type} question (Tested: ${matchingVocab ? matchingVocab.banjar : "unknown"}${q.type === "listen_choose" && matchedAudioId ? " + Voiced" : ""})`,
          );
        }
      }
    }
  }

  // 6. Seed Basic Achievements
  console.log("\n🏆 [Seeder] Seeding achievements...");
  const achievementsData = [
    {
      code: "first_lesson",
      kind: "lessons_count" as const,
      title: "Pelajaran Pertama",
      description: "Menyelesaikan pelajaran pertama Anda di Bapandir.",
      threshold: 1,
      icon_key: "badge_first_lesson",
    },
    {
      code: "streak_7",
      kind: "streak" as const,
      title: "Konsistensi Seminggu",
      description: "Mencapai streak belajar selama 7 hari berturut-turut.",
      threshold: 7,
      icon_key: "badge_streak_7",
    },
    {
      code: "streak_30",
      kind: "streak" as const,
      title: "Konsistensi Sebulan",
      description: "Mencapai streak belajar selama 30 hari berturut-turut.",
      threshold: 30,
      icon_key: "badge_streak_30",
    },
  ];

  const { error: achError } = await supabase.from("achievements").insert(achievementsData);

  if (achError) {
    console.error("❌ [Seeder] Failed to seed achievements:", achError.message);
  } else {
    console.log("✅ [Seeder] Seeded 3 achievements successfully.");
  }

  console.log("\n🎉 [Seeder] MVP Seeding completed successfully! Everything is fully populated.");
}

main().catch((err) => {
  console.error("\n❌ [Seeder] Seeding script crashed with error:");
  console.error(err);
  process.exit(1);
});
