const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

// Manually parse .env.local file
const envPath = path.resolve(__dirname, '../.env.local');
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, 'utf8');
  envContent.split('\n').forEach(line => {
    line = line.trim();
    if (line && !line.startsWith('#')) {
      const index = line.indexOf('=');
      if (index !== -1) {
        const key = line.substring(0, index).trim();
        let val = line.substring(index + 1).trim();
        // Remove surrounding single/double quotes if present
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.substring(1, val.length - 1);
        }
        process.env[key] = val;
      }
    }
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  console.error("❌ Gagal: NEXT_PUBLIC_SUPABASE_URL atau SUPABASE_SERVICE_ROLE_KEY tidak ditemukan di .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

async function run() {
  console.log("Memeriksa data pengguna di Auth Supabase...");
  
  try {
    const { data: { users }, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
      console.error("❌ Gagal membaca data pengguna:", error.message);
      process.exit(1);
    }

    console.log(`Menemukan ${users.length} pengguna di auth.users.`);
    
    if (users.length > 0) {
      console.log("\nDaftar pengguna terdaftar:");
      users.forEach((u, i) => {
        const username = u.user_metadata?.username || "-";
        console.log(`${i + 1}. Email: ${u.email} | Username: ${username} | ID: ${u.id}`);
      });
      console.log("\nAnda dapat masuk menggunakan salah satu akun di atas.");
    } else {
      console.log("\nBelum ada pengguna terdaftar. Membuat akun sampel baru...");
      
      const sampleEmail = "user@bapandir.com";
      const samplePassword = "user123";
      const sampleUsername = "pengguna_banjar";
      const sampleDisplayName = "Pengguna Banjar";

      const { data: { user }, error: createError } = await supabase.auth.admin.createUser({
        email: sampleEmail,
        password: samplePassword,
        email_confirm: true,
        user_metadata: {
          username: sampleUsername,
          display_name: sampleDisplayName,
          motivation: "melestarikan_budaya",
          timezone: "Asia/Makassar"
        }
      });

      if (createError) {
        console.error("❌ Gagal membuat akun sampel:", createError.message);
        process.exit(1);
      }

      console.log("\n✅ Akun sampel berhasil dibuat!");
      console.log("-----------------------------------------");
      console.log(`Email         : ${sampleEmail}`);
      console.log(`Kata Sandi    : ${samplePassword}`);
      console.log(`Username      : ${sampleUsername}`);
      console.log(`Nama Tampilan : ${sampleDisplayName}`);
      console.log("-----------------------------------------");
      console.log("Gunakan detail di atas untuk masuk di halaman /login.");
    }
  } catch (err) {
    console.error("❌ Terjadi kesalahan tidak terduga:", err.message);
  }
}

run();
