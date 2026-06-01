import fs from "fs";
import path from "path";

// Load .env.local manually first before importing any files that validate env at module load time
try {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, "utf-8");
    envContent.split("\n").forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || "";
        // Clean outer quotes if present
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.substring(1, value.length - 1);
        } else if (value.startsWith("'") && value.endsWith("'")) {
          value = value.substring(1, value.length - 1);
        }
        process.env[key] = value.trim();
      }
    });
    console.log("📝 Loaded .env.local environment variables successfully.");
  } else {
    console.warn("⚠️ .env.local not found at:", envPath);
  }
} catch (e) {
  console.warn("⚠️ Failed to load .env.local:", e);
}

async function main() {
  console.log("🚀 Menjalankan uji coba generateQuestions via Gemini...");
  
  // Dynamically import generateQuestions after environment variables are loaded
  const { generateQuestions } = await import("../lib/ai/gemini");
  
  const testVocabs = ["Ulun", "Pian", "Abah", "Uma", "Kayapa habar"];
  const targetCount = 4;
  
  try {
    console.log(`\n--- UJI COBA 1: Normal Flow dengan ${testVocabs.length} Kosa Kata ---`);
    const result1 = await generateQuestions(testVocabs, targetCount);
    console.log("✅ Sukses menghasilkan soal latihan!");
    console.log("Hasil JSON:");
    console.log(JSON.stringify(result1, null, 2));
    
    console.log(`\nJumlah soal ter-generate: ${result1.questions.length}`);
    
    result1.questions.forEach((q, i) => {
      console.log(`\n[Soal ${i + 1}]`);
      console.log(`- Tipe: "${q.type}"`);
      console.log(`- Prompt: "${q.prompt}"`);
      console.log(`- Jawaban Benar: "${q.correct_answer}"`);
      console.log(`- Confidence Score: ${q.ai_confidence}`);
      console.log(`- Opsi Jawaban:`);
      q.answer_options.forEach((opt, j) => {
        console.log(`   [${j + 1}] ${opt.label} (${opt.is_correct ? "BENAR ✅" : "SALAH ❌"})`);
      });
    });

    console.log(`\n--- UJI COBA 2: Fallback Flow dengan Kosa Kata Kosong ---`);
    const result2 = await generateQuestions([], 2);
    console.log("✅ Sukses menghasilkan soal latihan (fallback)!");
    console.log(`Jumlah soal ter-generate: ${result2.questions.length}`);
    result2.questions.forEach((q, i) => {
      console.log(`\n[Soal Fallback ${i + 1}]`);
      console.log(`- Tipe: "${q.type}"`);
      console.log(`- Prompt: "${q.prompt}"`);
      console.log(`- Jawaban Benar: "${q.correct_answer}"`);
      console.log(`- Opsi Jawaban:`);
      q.answer_options.forEach((opt, j) => {
        console.log(`   [${j + 1}] ${opt.label} (${opt.is_correct ? "BENAR ✅" : "SALAH ❌"})`);
      });
    });
    
  } catch (error) {
    console.error("\n❌ Uji coba gagal dengan error:", error);
  }
}

main();
