import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { env } from "@/lib/utils/env";

/**
 * Refreshes the user's Supabase session and enforces route guarding.
 * - Redirects unauthenticated users to `/login` if trying to access protected rutes.
 * - Redirects authenticated users to `/home` if trying to access public auth/onboarding pages.
 */
export const updateSession = async (request: NextRequest) => {
  // Enforce environment validation on every middleware execution
  if (!env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL");
  }

  // Create an initial response
  let response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const supabase = createServerClient(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });
          response = NextResponse.next({
            request: {
              headers: request.headers,
            },
          });
          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    },
  );

  // IMPORTANT: Call getUser() to refresh the session token from cookies
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const url = request.nextUrl.clone();
  const pathname = url.pathname;

  // Define public pages
  const isAuthPage = pathname === "/login" || pathname === "/register";
  const isOnboardingPage = pathname === "/onboarding";
  const isPublicPage = isAuthPage || isOnboardingPage;

  if (!user) {
    // Unauthenticated users accessing protected app routes (e.g. /home, /vocabulary) are redirected to /login
    if (!isPublicPage && pathname !== "/") {
      url.pathname = "/login";
      return NextResponse.redirect(url);
    }
  } else {
    // Authenticated users trying to access login, register, onboarding, or landing are redirected to /home
    if (isPublicPage || pathname === "/") {
      url.pathname = "/home";
      return NextResponse.redirect(url);
    }
  }

  return response;
};
