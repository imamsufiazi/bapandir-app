import { createBrowserClient as createSupabaseBrowserClient } from "@supabase/ssr";
import { env } from "@/lib/utils/env";

/**
 * Creates a Supabase client for use in Browser / Client Components.
 * Utilizes validated client-side environment variables.
 */
export const createBrowserClient = () => {
  return createSupabaseBrowserClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
};
