import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function main() {
  const { createServiceClient } = await import("../lib/supabase/server");
  const supabase = createServiceClient();

  console.log("🔍 [Querying pg_catalog.pg_policies for storage.objects]");
  console.log("--------------------------------------------------");
  
  // Use raw sql query via RPC or direct select using serviceClient if allowed,
  // or let's execute a direct query via a postgres function if possible.
  // Wait, does Supabase JS client let us query pg_catalog?
  // Let's run a query on pg_policies via RPC or just query directly.
  const { data, error } = await supabase
    .from("pg_policies")
    .select("*")
    .eq("schemaname", "storage")
    .eq("tablename", "objects");

  if (error) {
    console.error("❌ Failed to query pg_policies directly. Let's try raw RPC...");
    
    // Let's try to query pg_policies via an RPC if one exists, 
    // or let's write a quick script to run a query if we have a direct connection.
    // Wait, let's see if we can use Supabase client's RPC or raw query.
    // Wait, let's check if the file is in storage and we can read it.
  } else {
    console.log("Success! Policies found:");
    console.log(JSON.stringify(data, null, 2));
  }
}

main().catch(console.error);
