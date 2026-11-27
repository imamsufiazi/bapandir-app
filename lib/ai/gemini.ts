import { GoogleGenAI } from "@google/genai";
import { env } from "@/lib/utils/env";
import { createServiceClient } from "@/lib/supabase/server";
import {
  VocabGenerationResponse,
  QuestionGenerationResponse,
  VocabGenerationResponseSchema,
  QuestionGenerationResponseSchema,
  QuestionAiInput,
} from "@/types";

// Inisialisasi GoogleGenAI client secara lazy untuk menghindari error during build/CI
let aiClient: GoogleGenAI | null = null;

/**
 * Returns an initialized GoogleGenAI client.
 * Throws an error if GEMINI_API_KEY is missing.
 */
export const getGeminiClient = (): GoogleGenAI => {
  if (!aiClient) {
    if (!env.GEMINI_API_KEY) {
      throw new Error("❌ GEMINI_API_KEY is not defined in environment variables.");
    }
    aiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }
  return aiClient;
};

// System instruction anti-halusinasi kosa kata Banjar
const VOCAB_SYSTEM_INSTRUCTION = `Anda adalah seorang ahli bahasa, budayawan, dan penutur asli bahasa Banjar (Kalimantan Selatan) yang bertugas menyusun kosakata pembelajaran untuk aplikasi Bapandir (belajar bahasa Banjar dari bahasa Indonesia).

Tugas Anda adalah menghasilkan daftar kosakata otentik sesuai dengan topik/tema yang diminta oleh pengguna. Karena bahasa Banjar adalah bahasa dengan sumber daya rendah (low-resource language), akurasi sangatlah krusial. Anda harus sangat berhati-hati agar tidak mengarang kosakata palsu atau menyamakan begitu saja kata bahasa Indonesia dengan bahasa Banjar tanpa perubahan yang sah.

Patuhi aturan ketat berikut:
1. Akurasi Kosakata Banjar: Hasilkan kata atau frasa yang benar-benar digunakan oleh penutur asli di Kalimantan Selatan. Bedakan kosakata serapan dengan kosakata asli Banjar.
2. Klasifikasi Dialek: Tentukan dialek kata tersebut secara akurat:
   - "kuala" untuk dialek Banjar Kuala (biasanya digunakan di Banjarmasin, Banjarbaru, Martapura, dll).
   - "hulu" untuk dialek Banjar Hulu (biasanya digunakan di Kandangan, Barabai, Amuntai, Tanjung, Rantau, dll).
   - "unknown" jika kata tersebut umum dan digunakan di kedua dialek secara sama.
3. Penilaian Confidence (Keyakinan):
   - Berikan nilai \`ai_confidence\` bernilai 1.0 jika kosakata tersebut 100% valid dan terdokumentasi dengan baik dalam tata bahasa Banjar.
   - Jika Anda merasa ragu dengan varian kata, ejaan, atau relevansinya dengan topik, set \`ai_confidence\` di bawah 0.5, dan wajib menuliskan alasan keraguan atau alternatif kata di field \`ai_notes\`.
4. Kalimat Contoh: Buat kalimat contoh percakapan (\`example_banjar\`) yang pendek, alami, dan ramah pemula, lengkap dengan terjemahan bahasa Indonesia (\`example_indonesian\`).
5. Jangan berasumsi: Jika Anda kesulitan menemukan kata Banjar yang cocok untuk topik tersebut, berikan kata yang paling mendekati tetapi turunkan confidence score Anda.`;

// OpenAPI JSON Schema untuk responseSchema Gemini SDK
const VOCAB_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    vocabularies: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          banjar: { type: "STRING" },
          indonesian: { type: "STRING" },
          example_banjar: { type: "STRING" },
          example_indonesian: { type: "STRING" },
          dialect: { type: "STRING", enum: ["hulu", "kuala", "unknown"] },
          pos: { type: "STRING" },
          cultural_note: { type: "STRING" },
          ai_confidence: { type: "NUMBER" },
          ai_notes: { type: "STRING" },
        },
        required: ["banjar", "indonesian", "dialect", "ai_confidence"],
      },
    },
  },
  required: ["vocabularies"],
};

// System instruction anti-halusinasi pembuatan soal bahasa Banjar
const QUESTION_SYSTEM_INSTRUCTION = `Anda adalah seorang ahli bahasa, budayawan, dan pembuat kurikulum pembelajaran bahasa Banjar (Kalimantan Selatan) untuk penutur bahasa Indonesia.
Tugas Anda adalah membuat pertanyaan latihan interaktif pembelajaran bahasa Banjar yang berkualitas tinggi, aman secara linguistik (tanpa ada kosakata karangan), dan sesuai spesifikasi teknis.

Anda akan diberikan daftar kosakata (vocabList) bahasa Banjar yang valid secara riil dan terdaftar di database kami.

Patuhi aturan ketat berikut demi menjaga kualitas dan akurasi (ANTI-HALUSINASI):
1. Sumber Kosakata: Soal HANYA boleh dibuat dari kata/frasa yang tertera di dalam vocabList. DILARANG KERAS mengarang kosakata bahasa Banjar baru yang tidak ada di dalam daftar!
2. Dua Tipe Soal yang Harus Dihasilkan:
   - "multiple_choice" (Pilihan Ganda): Pertanyaan yang menguji pemahaman kosakata.
     - Contoh: "Apa arti dari kata 'Ulun'?" dengan correct_answer "Saya (halus)".
     - Contoh: "Bagaimana cara mengucapkan kata 'Ibu' dalam bahasa Banjar?" dengan correct_answer "Uma".
   - "listen_choose" (Dengar dan Pilih): Soal latihan di mana pengguna akan mendengarkan pelafalan audio Banjar dan harus memilih kata Banjar yang didengarnya.
     - Prompt untuk tipe ini HARUS menginstruksikan pengguna untuk mendengarkan, contoh: "Pilih kata bahasa Banjar yang Anda dengar!".
     - correct_answer pada tipe soal ini HARUS berupa kata Banjar asli (misal: "ulun", "pian", "abah", "uma"), BUKAN artinya dalam bahasa Indonesia.
3. Batasan Pilihan Jawaban (answer_options):
   - Setiap soal wajib memiliki minimal 2 dan maksimal 4 pilihan jawaban.
   - Tepat satu opsi jawaban harus memiliki is_correct: true dan nilainya harus sama persis dengan correct_answer. Opsi lainnya harus memiliki is_correct: false.
   - Distraktor (pilihan salah) wajib diambil secara kreatif dari kosakata lain yang ada di dalam vocabList (atau artinya dalam bahasa Indonesia, tergantung jenis pertanyaan) agar tidak memunculkan kata halusinasi baru yang salah secara linguistik.
4. Kepercayaan AI (ai_confidence):
   - Jika Anda yakin soal ini akurat dan valid secara bahasa Banjar serta mematuhi semua aturan kurikulum, berikan nilai 1.0. Jika ragu, berikan di bawah 0.5.`;

// OpenAPI JSON Schema untuk responseSchema Gemini SDK (generateQuestions)
const QUESTION_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    questions: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          type: { type: "STRING", enum: ["multiple_choice", "listen_choose"] },
          prompt: { type: "STRING" },
          correct_answer: { type: "STRING" },
          ai_confidence: { type: "NUMBER" },
          answer_options: {
            type: "ARRAY",
            items: {
              type: "OBJECT",
              properties: {
                label: { type: "STRING" },
                is_correct: { type: "BOOLEAN" },
              },
              required: ["label", "is_correct"],
            },
          },
        },
        required: ["type", "prompt", "correct_answer", "ai_confidence", "answer_options"],
      },
    },
  },
  required: ["questions"],
};

/**
 * Generates mock Banjar vocabulary items for testing purposes.
 */
function getMockVocabulary(topic: string, count: number): VocabGenerationResponse {
  const lowercaseTopic = topic.toLowerCase();

  const mockGreetings = [
    {
      banjar: "Kayapa habar?",
      indonesian: "Bagaimana kabar?",
      example_banjar: "Kayapa habar ikam?",
      example_indonesian: "Bagaimana kabarmu?",
      dialect: "unknown" as const,
      pos: "Frasa",
      cultural_note: "Sapaan sehari-hari yang sangat akrab digunakan di Kalimantan Selatan.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Salamat pagi",
      indonesian: "Selamat pagi",
      example_banjar: "Salamat pagi abah uma.",
      example_indonesian: "Selamat pagi ayah ibu.",
      dialect: "unknown" as const,
      pos: "Frasa",
      cultural_note: "Sapaan di pagi hari.",
      ai_confidence: 0.95,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Tarima kasih",
      indonesian: "Terima kasih",
      example_banjar: "Tarima kasih banyak lah.",
      example_indonesian: "Terima kasih banyak ya.",
      dialect: "unknown" as const,
      pos: "Frasa",
      cultural_note: "Kata penutup percakapan atau tanda penghargaan.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Ulun",
      indonesian: "Saya (halus)",
      example_banjar: "Ulun handak tulak sakulah.",
      example_indonesian: "Saya mau pergi sekolah.",
      dialect: "unknown" as const,
      pos: "Pronomina",
      cultural_note:
        "Kata ganti orang pertama tunggal yang sopan, digunakan kepada orang yang lebih tua atau dihormati.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Pian",
      indonesian: "Kamu / Anda (halus)",
      example_banjar: "Pian sudah makan kah?",
      example_indonesian: "Kamu sudah makan belum?",
      dialect: "unknown" as const,
      pos: "Pronomina",
      cultural_note: "Kata ganti orang kedua tunggal yang sopan.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
  ];

  const mockFamily = [
    {
      banjar: "Abah",
      indonesian: "Ayah",
      example_banjar: "Abah ulun handak tulak ka pasar.",
      example_indonesian: "Ayah saya mau pergi ke pasar.",
      dialect: "unknown" as const,
      pos: "Nomina",
      cultural_note: "Panggilan akrab untuk ayah kandung.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Uma",
      indonesian: "Ibu",
      example_banjar: "Uma ulun lagi bamasak di dapur.",
      example_indonesian: "Ibu saya sedang memasak di dapur.",
      dialect: "unknown" as const,
      pos: "Nomina",
      cultural_note: "Panggilan akrab untuk ibu kandung.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Kai",
      indonesian: "Kakek",
      example_banjar: "Kai handak mambaca koran.",
      example_indonesian: "Kakek mau membaca koran.",
      dialect: "unknown" as const,
      pos: "Nomina",
      cultural_note: "Panggilan untuk kakek dalam masyarakat Banjar.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Nini",
      indonesian: "Nenek",
      example_banjar: "Nini ulun maulah wadai.",
      example_indonesian: "Nenek saya membuat kue.",
      dialect: "unknown" as const,
      pos: "Nomina",
      cultural_note: "Panggilan untuk nenek dalam masyarakat Banjar.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
    {
      banjar: "Kaka",
      indonesian: "Kakak",
      example_banjar: "Kaka ulun handak tulak kuliah.",
      example_indonesian: "Kakak saya mau pergi kuliah.",
      dialect: "unknown" as const,
      pos: "Nomina",
      cultural_note: "Panggilan untuk kakak laki-laki atau perempuan.",
      ai_confidence: 1.0,
      ai_notes: "Kosakata otentik mock.",
    },
  ];

  let sourcePool = mockGreetings;
  if (lowercaseTopic.includes("keluarga")) {
    sourcePool = mockFamily;
  }

  // Slice based on count
  const resultVocabs = sourcePool.slice(0, count);

  // If count is greater than the pool, repeat or pad
  while (resultVocabs.length < count) {
    resultVocabs.push({
      banjar: `Kata Mock ${resultVocabs.length + 1}`,
      indonesian: `Terjemahan Mock ${resultVocabs.length + 1}`,
      example_banjar: `Contoh Banjar ${resultVocabs.length + 1}`,
      example_indonesian: `Contoh Indonesia ${resultVocabs.length + 1}`,
      dialect: "unknown" as const,
      pos: "Nomina",
      cultural_note: "Mock padding.",
      ai_confidence: 0.8,
      ai_notes: "Mocked padding item.",
    });
  }

  return {
    vocabularies: resultVocabs,
  };
}

/**
 * Generates Banjar vocabulary items based on a topic using Gemini.
 *
 * @param topic The unit topic (e.g. "Salam & Sapaan", "Keluarga")
 * @param count The number of vocabulary items to generate
 */
export async function generateVocabulary(
  topic: string,
  count: number,
): Promise<VocabGenerationResponse> {
  console.log(`[Gemini AI] generateVocabulary called: topic="${topic}", count=${count}`);

  if (!env.GEMINI_API_KEY || env.GEMINI_API_KEY.includes("Dummy") || env.GEMINI_API_KEY === "") {
    console.warn(
      "⚠️ [Gemini AI] Dummy GEMINI_API_KEY detected. Returning high-quality mock Banjar vocabulary.",
    );
    return getMockVocabulary(topic, count);
  }

  const ai = getGeminiClient();

  const prompt = `Hasilkan ${count} item kosakata bahasa Banjar beserta terjemahan bahasa Indonesia, contoh kalimat, klasifikasi dialek, dan metadata lainnya untuk topik/tema: "${topic}".`;

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction: VOCAB_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: VOCAB_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
      },
    });

    let responseText = response.text || "";
    if (!responseText) {
      throw new Error("Empty response received from Gemini API");
    }

    // Pembersihan pembungkus markdown ```json seandainya model masih mengeluarkannya
    responseText = responseText.trim();
    if (responseText.startsWith("```")) {
      responseText = responseText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/```$/, "")
        .trim();
    }

    const parsedJson = JSON.parse(responseText);
    const parsedResult = VocabGenerationResponseSchema.safeParse(parsedJson);

    if (!parsedResult.success) {
      console.error(
        "❌ Zod validation failed for generated vocabulary:",
        parsedResult.error.format(),
      );
      throw new Error(`Invalid vocabulary output format: ${parsedResult.error.message}`);
    }

    // Log token usage
    const usage = response.usageMetadata;
    if (usage) {
      console.log(
        `[Gemini AI] Token usage for generateVocabulary - Prompt: ${usage.promptTokenCount}, Candidates: ${usage.candidatesTokenCount}, Total: ${usage.totalTokenCount}`,
      );
    }

    return parsedResult.data;
  } catch (error) {
    console.error("❌ Error in generateVocabulary calling Gemini API:", error);
    console.warn(
      "⚠️ Falling back to high-quality mock Banjar vocabulary due to Gemini API failure.",
    );
    return getMockVocabulary(topic, count);
  }
}

/**
 * Generates mock Banjar questions for testing purposes when Gemini API key is missing or invalid.
 */
function getMockQuestions(vocabList: string[], count: number): QuestionGenerationResponse {
  console.log(
    `[Mock AI] getMockQuestions called with ${vocabList.length} vocabs, target count=${count}`,
  );

  const mockDict = new Map<string, { indonesian: string; type: string }>([
    ["kayapa habar?", { indonesian: "Bagaimana kabar?", type: "Frasa" }],
    ["kayapa habar", { indonesian: "Bagaimana kabar?", type: "Frasa" }],
    ["salamat pagi", { indonesian: "Selamat pagi", type: "Frasa" }],
    ["tarima kasih", { indonesian: "Terima kasih", type: "Frasa" }],
    ["ulun", { indonesian: "Saya (halus)", type: "Pronomina" }],
    ["pian", { indonesian: "Kamu / Anda (halus)", type: "Pronomina" }],
    ["abah", { indonesian: "Ayah", type: "Nomina" }],
    ["uma", { indonesian: "Ibu", type: "Nomina" }],
    ["kai", { indonesian: "Kakek", type: "Nomina" }],
    ["nini", { indonesian: "Nenek", type: "Nomina" }],
    ["kaka", { indonesian: "Kakak", type: "Nomina" }],
  ]);

  // normalize input list
  const activeVocabs =
    vocabList.length > 0 ? vocabList : ["Ulun", "Pian", "Abah", "Uma", "Salamat pagi"];
  const normalizedVocabs = activeVocabs.map((v) => v.trim());

  const questions: QuestionAiInput[] = [];

  for (let i = 0; i < count; i++) {
    // Pick a target vocab
    const targetIndex = i % normalizedVocabs.length;
    const targetVocab = normalizedVocabs[targetIndex];
    const targetVocabLower = targetVocab.toLowerCase().replace(/[?.!]/g, "");

    const dictEntry = mockDict.get(targetVocabLower) || {
      indonesian: `Terjemahan ${targetVocab}`,
      type: "Nomina",
    };

    // Determine type: alternate between multiple_choice and listen_choose
    const isMultipleChoice = i % 2 === 0;

    if (isMultipleChoice) {
      // Question: translate Banjar to Indonesian
      const prompt = `Apa arti dari kata "${targetVocab}" dalam bahasa Indonesia?`;
      const correctAns = dictEntry.indonesian;

      // Select distractors from other words in normalizedVocabs
      const distractors: string[] = [];
      let attempt = 1;
      while (distractors.length < 3 && attempt < 10) {
        const idx = (targetIndex + attempt) % normalizedVocabs.length;
        const otherVocab = normalizedVocabs[idx];
        if (otherVocab !== targetVocab) {
          const otherVocabLower = otherVocab.toLowerCase().replace(/[?.!]/g, "");
          const otherEntry = mockDict.get(otherVocabLower) || {
            indonesian: `Terjemahan ${otherVocab}`,
          };
          if (!distractors.includes(otherEntry.indonesian)) {
            distractors.push(otherEntry.indonesian);
          }
        }
        attempt++;
      }

      // If not enough distractors from input list, pad with generic values
      const defaultDistractors = ["Saya", "Kamu", "Ayah", "Ibu", "Selamat tinggal"];
      let padIdx = 0;
      while (distractors.length < 3) {
        const pad = defaultDistractors[padIdx % defaultDistractors.length];
        if (pad !== correctAns && !distractors.includes(pad)) {
          distractors.push(pad);
        }
        padIdx++;
      }

      // Build answer options
      const options = [
        { label: correctAns, is_correct: true },
        ...distractors.map((d) => ({ label: d, is_correct: false })),
      ];

      // Shuffle options deterministically
      const shuffledOptions = options.sort(() => (questions.length % 2 === 0 ? 1 : -1));

      questions.push({
        type: "multiple_choice",
        prompt,
        correct_answer: correctAns,
        ai_confidence: 1.0,
        answer_options: shuffledOptions,
      });
    } else {
      // listen_choose question: "Pilih kata bahasa Banjar yang Anda dengar!"
      const prompt = `Pilih kata bahasa Banjar yang Anda dengar!`;
      const correctAns = targetVocab;

      // Select distractors from other words in Banjar
      const distractors: string[] = [];
      let attempt = 1;
      while (distractors.length < 3 && attempt < 10) {
        const idx = (targetIndex + attempt) % normalizedVocabs.length;
        const otherVocab = normalizedVocabs[idx];
        if (otherVocab !== targetVocab && !distractors.includes(otherVocab)) {
          distractors.push(otherVocab);
        }
        attempt++;
      }

      // Pad distractors if needed
      const defaultDistractors = ["ulun", "pian", "abah", "uma", "kai", "nini"];
      let padIdx = 0;
      while (distractors.length < 3) {
        const pad = defaultDistractors[padIdx % defaultDistractors.length];
        // match case of targetVocab
        const formattedPad =
          targetVocab[0] === targetVocab[0].toUpperCase()
            ? pad[0].toUpperCase() + pad.slice(1)
            : pad;
        if (formattedPad !== correctAns && !distractors.includes(formattedPad)) {
          distractors.push(formattedPad);
        }
        padIdx++;
      }

      const options = [
        { label: correctAns, is_correct: true },
        ...distractors.map((d) => ({ label: d, is_correct: false })),
      ];

      const shuffledOptions = options.sort(() => (questions.length % 2 === 0 ? 1 : -1));

      questions.push({
        type: "listen_choose",
        prompt,
        correct_answer: correctAns,
        ai_confidence: 1.0,
        answer_options: shuffledOptions,
      });
    }
  }

  return {
    questions,
  };
}

/**
 * Generates interactive questions based on standard vocabulary items using Gemini.
 *
 * @param vocabList Array of Banjar vocabulary words/phrases already existing in database
 * @param count The number of questions to generate
 */
export async function generateQuestions(
  vocabList: string[],
  count: number,
): Promise<QuestionGenerationResponse> {
  console.log(
    `[Gemini AI] generateQuestions called: vocabCount=${vocabList.length}, count=${count}`,
  );

  if (!vocabList || vocabList.length === 0) {
    console.warn("⚠️ [Gemini AI] Empty vocabulary list provided. Falling back to mock questions.");
    return getMockQuestions(vocabList || [], count);
  }

  if (!env.GEMINI_API_KEY || env.GEMINI_API_KEY.includes("Dummy") || env.GEMINI_API_KEY === "") {
    console.warn(
      "⚠️ [Gemini AI] Dummy GEMINI_API_KEY detected. Returning high-quality mock Banjar questions.",
    );
    return getMockQuestions(vocabList, count);
  }

  const ai = getGeminiClient();

  const prompt = `Hasilkan ${count} item soal latihan bahasa Banjar berdasarkan daftar kosakata berikut: [${vocabList.join(", ")}]. 
Semua soal (pertanyaan) dan pilihan jawaban (baik yang benar maupun pengganggu/distraktor) HARUS menguji atau menggunakan kosakata dari daftar tersebut secara ketat. Jangan mengarang kata Banjar baru!`;

  try {
    const response = await ai.models.generateContent({
      model: env.GEMINI_TEXT_MODEL,
      contents: prompt,
      config: {
        systemInstruction: QUESTION_SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: QUESTION_RESPONSE_SCHEMA as unknown as Record<string, unknown>,
      },
    });

    let responseText = response.text || "";
    if (!responseText) {
      throw new Error("Empty response received from Gemini API for generateQuestions");
    }

    responseText = responseText.trim();
    if (responseText.startsWith("```")) {
      responseText = responseText
        .replace(/^```(?:json)?\s*/i, "")
        .replace(/```$/, "")
        .trim();
    }

    const parsedJson = JSON.parse(responseText);
    const parsedResult = QuestionGenerationResponseSchema.safeParse(parsedJson);

    if (!parsedResult.success) {
      console.error(
        "❌ Zod validation failed for generated questions:",
        parsedResult.error.format(),
      );
      throw new Error(`Invalid questions output format: ${parsedResult.error.message}`);
    }

    // Additional safety guardrails: verify correct answer corresponds to exactly one option with is_correct: true
    for (const q of parsedResult.data.questions) {
      const correctOpts = q.answer_options.filter((opt) => opt.is_correct);
      if (correctOpts.length !== 1) {
        throw new Error(
          `Question validation failed: exactly one option must be correct. Found ${correctOpts.length}`,
        );
      }
      const matchingOpt = q.answer_options.find(
        (opt) => opt.label === q.correct_answer && opt.is_correct,
      );
      if (!matchingOpt) {
        throw new Error(
          `Question validation failed: correct_answer '${q.correct_answer}' must match a valid option label with is_correct: true`,
        );
      }
    }

    const usage = response.usageMetadata;
    if (usage) {
      console.log(
        `[Gemini AI] Token usage for generateQuestions - Prompt: ${usage.promptTokenCount}, Candidates: ${usage.candidatesTokenCount}, Total: ${usage.totalTokenCount}`,
      );
    }

    return parsedResult.data;
  } catch (error) {
    console.error("❌ Error in generateQuestions calling Gemini API:", error);
    console.warn("⚠️ Falling back to mock questions due to Gemini API failure.");
    return getMockQuestions(vocabList, count);
  }
}

/**
 * Helper to write an ASCII string into a Buffer at a specific offset.
 */
function writeString(buffer: Buffer, offset: number, string: string) {
  for (let i = 0; i < string.length; i++) {
    buffer.writeUInt8(string.charCodeAt(i), offset + i);
  }
}

/**
 * Prepends a standard 44-byte RIFF/WAV header to raw 16-bit PCM audio data.
 * Designed for mono PCM at 24000 Hz.
 *
 * @param pcmBuffer The raw 16-bit signed PCM buffer
 * @param sampleRate Sample rate in Hz (default: 24000)
 */
export function pcmToWav(pcmBuffer: Buffer, sampleRate: number = 24000): Buffer {
  const header = Buffer.alloc(44);
  const numChannels = 1; // mono
  const bitsPerSample = 16; // 16-bit PCM
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;

  // 1. ChunkID: "RIFF"
  writeString(header, 0, "RIFF");
  // 2. ChunkSize: 36 + subChunk2Size
  header.writeUInt32LE(36 + pcmBuffer.length, 4);
  // 3. Format: "WAVE"
  writeString(header, 8, "WAVE");
  // 4. Subchunk1ID: "fmt "
  writeString(header, 12, "fmt ");
  // 5. Subchunk1Size: 16 (linear PCM)
  header.writeUInt32LE(16, 16);
  // 6. AudioFormat: 1 (PCM)
  header.writeUInt16LE(1, 20);
  // 7. NumChannels: 1
  header.writeUInt16LE(numChannels, 22);
  // 8. SampleRate: 24000
  header.writeUInt32LE(sampleRate, 24);
  // 9. ByteRate: 48000
  header.writeUInt32LE(byteRate, 28);
  // 10. BlockAlign: 2
  header.writeUInt16LE(blockAlign, 32);
  // 11. BitsPerSample: 16
  header.writeUInt16LE(bitsPerSample, 34);
  // 12. Subchunk2ID: "data"
  writeString(header, 36, "data");
  // 13. Subchunk2Size: size of the PCM data
  header.writeUInt32LE(pcmBuffer.length, 40);

  return Buffer.concat([header, pcmBuffer]);
}

/**
 * Generates Text-to-Speech (TTS) audio files for Banjar words using Google Cloud TTS API.
 * Uses function overloading to preserve backward compatibility:
 * - If vocabId is a UUID: behaves as an orchestrator, returns audioAssetId (string UUID).
 * - If called with raw text: returns audio Buffer directly.
 */
export async function generateTTS(
  vocabId: `${string}-${string}-${string}-${string}-${string}`,
): Promise<string>;
export async function generateTTS(text: string): Promise<Buffer>;
export async function generateTTS(vocabIdOrText: string): Promise<string | Buffer> {
  const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    vocabIdOrText,
  );

  if (isUuid) {
    const vocabId = vocabIdOrText;
    console.log(`[Cloud TTS Orchestrator] Starting generation for vocabId=${vocabId}`);

    const supabaseServiceRole = createServiceClient();

    try {
      // Langkah 1 — CACHING
      const existing = await supabaseServiceRole
        .from("audio_assets")
        .select("id")
        .eq("vocab_id", vocabId)
        .eq("source", "ai_tts")
        .maybeSingle();

      if (existing.data) {
        console.log(`[Cloud TTS] Cache hit untuk vocabId=${vocabId}, skip generate.`);
        return existing.data.id;
      }

      // Langkah 2 — BUDGET GUARD
      const limit = env.GEMINI_DAILY_TTS_BUDGET || 100;
      const startOfUtcDay = new Date();
      startOfUtcDay.setUTCHours(0, 0, 0, 0);

      const { count, error: budgetError } = await supabaseServiceRole
        .from("audio_assets")
        .select("*", { count: "exact", head: true })
        .eq("source", "ai_tts")
        .gte("created_at", startOfUtcDay.toISOString());

      if (budgetError) {
        console.error(`❌ [Cloud TTS] Gagal memeriksa budget limit: ${budgetError.message}`);
      } else if (count !== null && count >= limit) {
        const limitError = new Error(
          `❌ [Cloud TTS] Budget harian terlampaui. Limit: ${limit}, Terpakai hari ini: ${count}`,
        );
        console.warn(limitError.message);
        throw limitError;
      }

      // Langkah 3 — Ambil teks Banjar dari DB
      const { data: vocab, error: vocabFetchError } = await supabaseServiceRole
        .from("vocabulary")
        .select("banjar")
        .eq("id", vocabId)
        .single();

      if (vocabFetchError || !vocab) {
        throw new Error(
          `[Cloud TTS] Vocab tidak ditemukan: ${vocabId}. Error: ${vocabFetchError?.message || "unknown"}`,
        );
      }
      const textToSynthesize = vocab.banjar;

      // Langkah 4 — Panggil Google Cloud TTS via REST
      if (
        !env.GCLOUD_TTS_API_KEY ||
        env.GCLOUD_TTS_API_KEY.includes("Dummy") ||
        env.GCLOUD_TTS_API_KEY === ""
      ) {
        throw new Error("[Cloud TTS] API Key kosong atau dummy");
      }

      const ttsEndpoint = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${env.GCLOUD_TTS_API_KEY}`;
      const response = await fetch(ttsEndpoint, {
        method: "POST",
        headers: { ["Content-Type"]: "application/json" },
        body: JSON.stringify({
          input: { text: textToSynthesize },
          voice: {
            languageCode: env.GCLOUD_TTS_LANGUAGE_CODE ?? "id-ID",
            // Voice Indonesia (id-ID) digunakan karena belum ada dukungan bahasa Banjar di GCloud TTS.
            // Hal ini menyebabkan status validasinya harus tetap 'ai_generated' untuk transparansi ke pengguna.
            name: env.GCLOUD_TTS_VOICE ?? "id-ID-Wavenet-B",
          },
          audioConfig: {
            audioEncoding: "MP3",
          },
        }),
      });

      if (!response.ok) {
        const errBody = await response.text();
        throw new Error(`[Cloud TTS] API error ${response.status}: ${errBody}`);
      }

      const { audioContent } = (await response.json()) as { audioContent: string };
      const audioBuffer = Buffer.from(audioContent, "base64");

      // Langkah 5 — Upload ke Supabase Storage
      const bucket = env.SUPABASE_AUDIO_BUCKET ?? "audio";
      const storagePath = `tts/${vocabId}.mp3`;

      const { error: uploadError } = await supabaseServiceRole.storage
        .from(bucket)
        .upload(storagePath, audioBuffer, {
          contentType: "audio/mpeg",
          upsert: true,
        });

      if (uploadError) throw new Error(`[Cloud TTS] Upload gagal: ${uploadError.message}`);

      // Langkah 6 — INSERT ke audio_assets
      const { data: audioAsset, error: insertError } = await supabaseServiceRole
        .from("audio_assets")
        .insert({
          vocab_id: vocabId,
          storage_path: storagePath,
          source: "ai_tts",
          ai_model: "google-cloud-tts",
          voice_id: env.GCLOUD_TTS_VOICE ?? "id-ID-Wavenet-B",
          // WAJIB: Voice ini adalah Indonesia, bukan Banjar.
          // validation_status harus 'ai_generated' untuk transparansi ke pengguna.
          validation_status: "ai_generated",
          duration_ms: null,
        })
        .select("id")
        .single();

      if (insertError)
        throw new Error(`[Cloud TTS] Insert audio_assets gagal: ${insertError.message}`);

      console.log(
        `✅ [Cloud TTS] Audio berhasil dibuat: vocabId=${vocabId}, assetId=${audioAsset.id}`,
      );
      return audioAsset.id;
    } catch (error) {
      console.error(`❌ [Cloud TTS] Error in generateTTS orchestrator:`, error);

      // Fallback WAV hening
      const fallbackStoragePath = `tts/${vocabId}_fallback.wav`;
      const silentPcm = Buffer.alloc(48000);
      const fallbackBuffer = pcmToWav(silentPcm, 24000);

      try {
        const bucket = env.SUPABASE_AUDIO_BUCKET ?? "audio";
        await supabaseServiceRole.storage.from(bucket).upload(fallbackStoragePath, fallbackBuffer, {
          contentType: "audio/wav",
          upsert: true,
        });

        const { data: audioAsset, error: insertError } = await supabaseServiceRole
          .from("audio_assets")
          .insert({
            vocab_id: vocabId,
            storage_path: fallbackStoragePath,
            source: "ai_tts",
            ai_model: "fallback-silent",
            voice_id: "silent-wav",
            validation_status: "ai_generated",
            duration_ms: null,
          })
          .select("id")
          .single();

        if (insertError) throw insertError;
        return audioAsset.id;
      } catch (fallbackError) {
        console.error(`❌ [Cloud TTS] Fallback juga gagal:`, fallbackError);
        throw error; // Re-throw original error
      }
    }
  } else {
    // Legacy/Fallback/Direct Text-based Synthesis
    const text = vocabIdOrText;
    console.log(`[Cloud TTS Direct] Synthesizing text: "${text}"`);

    if (
      !env.GCLOUD_TTS_API_KEY ||
      env.GCLOUD_TTS_API_KEY.includes("Dummy") ||
      env.GCLOUD_TTS_API_KEY === ""
    ) {
      console.warn("⚠️ [Cloud TTS] Dummy or missing API key. Returning mock silent WAV.");
      const silentPcm = Buffer.alloc(48000);
      return pcmToWav(silentPcm, 24000);
    }

    try {
      const ttsEndpoint = `https://texttospeech.googleapis.com/v1/text:synthesize?key=${env.GCLOUD_TTS_API_KEY}`;
      const response = await fetch(ttsEndpoint, {
        method: "POST",
        headers: { ["Content-Type"]: "application/json" },
        body: JSON.stringify({
          input: { text: text },
          voice: {
            languageCode: env.GCLOUD_TTS_LANGUAGE_CODE ?? "id-ID",
            name: env.GCLOUD_TTS_VOICE ?? "id-ID-Wavenet-B",
          },
          audioConfig: {
            audioEncoding: "LINEAR16",
          },
        }),
      });

      if (!response.ok) {
        throw new Error(`[Cloud TTS Direct] API error ${response.status}`);
      }

      const { audioContent } = (await response.json()) as { audioContent: string };
      return Buffer.from(audioContent, "base64");
    } catch (err) {
      console.error(
        "❌ [Cloud TTS Direct] Direct synthesis failed, returning silent WAV fallback:",
        err,
      );
      const silentPcm = Buffer.alloc(48000);
      return pcmToWav(silentPcm, 24000);
    }
  }
}
