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

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false
  }
});

async function run() {
  console.log("Memeriksa integrasi tabel PostgreSQL (Profiles & Gamification)...");
  
  const { data: profiles, error: pErr } = await supabase.from('profiles').select('*');
  if (pErr) {
    console.error("❌ Gagal membaca tabel profiles:", pErr.message);
    process.exit(1);
  }
  
  console.log(`\n1. Jumlah baris di public.profiles: ${profiles.length}`);
  profiles.forEach(p => {
    console.log(`   - ID: ${p.id} | Username: ${p.username} | Motivasi: ${p.motivation}`);
  });

  const { data: xp, error: xErr } = await supabase.from('user_xp').select('*');
  console.log(`\n2. Jumlah baris di public.user_xp: ${xp ? xp.length : 0}`);
  if (xp) {
    xp.forEach(x => console.log(`   - User ID: ${x.user_id} | Total XP: ${x.total_xp}`));
  }

  const { data: streaks, error: sErr } = await supabase.from('streaks').select('*');
  console.log(`\n3. Jumlah baris di public.streaks: ${streaks ? streaks.length : 0}`);
  if (streaks) {
    streaks.forEach(s => console.log(`   - User ID: ${s.user_id} | Streak: ${s.current_streak} | Timezone: ${s.timezone}`));
  }

  const { data: hearts, error: hErr } = await supabase.from('hearts').select('*');
  console.log(`\n4. Jumlah baris di public.hearts: ${hearts ? hearts.length : 0}`);
  if (hearts) {
    hearts.forEach(h => console.log(`   - User ID: ${h.user_id} | Hearts: ${h.current_hearts}/${h.max_hearts}`));
  }
}

run();
