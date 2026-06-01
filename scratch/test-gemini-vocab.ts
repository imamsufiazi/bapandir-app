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
  console.log("🚀 Menjalankan uji coba generateVocabulary via Gemini...");
  
  // Dynamically import generateVocabulary after environment variables are loaded
  const { generateVocabulary } = await import("../lib/ai/gemini");
  
  const topic = "Salam & Sapaan";
  const count = 3;
  
  try {
    const result = await generateVocabulary(topic, count);
    console.log("\n✅ Sukses menghasilkan kosa kata!");
    console.log("Hasil JSON:");
    console.log(JSON.stringify(result, null, 2));
    
    console.log(`\nJumlah kosa kata ter-generate: ${result.vocabularies.length}`);
    
    result.vocabularies.forEach((vocab, i) => {
      console.log(`\n[Item ${i + 1}]`);
      console.log(`- Banjar: "${vocab.banjar}"`);
      console.log(`- Indonesian: "${vocab.indonesian}"`);
      console.log(`- Dialect: "${vocab.dialect}"`);
      console.log(`- Confidence Score: ${vocab.ai_confidence}`);
      console.log(`- AI Notes: "${vocab.ai_notes || 'N/A'}"`);
    });
  } catch (error) {
    console.error("\n❌ Uji coba gagal dengan error:", error);
  }
}

main();
