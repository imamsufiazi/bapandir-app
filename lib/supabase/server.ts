import { createServerClient as createSupabaseServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { env } from "@/lib/utils/env";

/**
 * Creates a cookie-based Supabase client for Server Components and Server Actions.
 * Since Next.js 15 cookies() returns a Promise, this function is async.
 */
export const createServerClient = async () => {
  const cookieStore = await cookies();

  return createSupabaseServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // This setAll method might be called from a Server Component.
            // Next.js throws an error when trying to write cookies in Server Components.
            // We ignore it safely since the middleware handles refreshing sessions.
          }
        },
      },
    },
  );
};

/**
 * Creates a Supabase client using the service_role key to bypass RLS.
 * This client must ONLY be used on the server (e.g. in seeding, batch jobs, or internal APIs).
 */
export const createServiceClient = () => {
  if (typeof window !== "undefined") {
    throw new Error("❌ [Security Breach] Service client cannot be created on client side.");
  }
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
};

