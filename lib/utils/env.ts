import { z } from "zod";

// Client-accessible environment variables (prefixed with NEXT_PUBLIC_)
const clientSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url({ message: "NEXT_PUBLIC_SUPABASE_URL must be a valid URL" }),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z
    .string()
    .min(1, { message: "NEXT_PUBLIC_SUPABASE_ANON_KEY cannot be empty" }),
  NEXT_PUBLIC_APP_URL: z.string().url({ message: "NEXT_PUBLIC_APP_URL must be a valid URL" }),
});

// Server-only environment variables (never expose to client)
const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z
    .string()
    .min(1, { message: "SUPABASE_SERVICE_ROLE_KEY cannot be empty" }),
  GEMINI_API_KEY: z.string().min(1, { message: "GEMINI_API_KEY cannot be empty" }),
  GEMINI_TEXT_MODEL: z.string().min(1, { message: "GEMINI_TEXT_MODEL cannot be empty" }),
  GEMINI_TTS_MODEL: z.string().min(1, { message: "GEMINI_TTS_MODEL cannot be empty" }),
  GEMINI_DAILY_TOKEN_BUDGET: z.coerce
    .number()
    .int()
    .positive({ message: "GEMINI_DAILY_TOKEN_BUDGET must be a positive integer" }),
  GEMINI_DAILY_TTS_BUDGET: z.coerce
    .number()
    .int()
    .positive({ message: "GEMINI_DAILY_TTS_BUDGET must be a positive integer" }),
  SUPABASE_AUDIO_BUCKET: z.string().min(1, { message: "SUPABASE_AUDIO_BUCKET cannot be empty" }),
  SIGNED_URL_TTL_SECONDS: z.coerce
    .number()
    .int()
    .positive({ message: "SIGNED_URL_TTL_SECONDS must be a positive integer" }),
  HEART_REFILL_MINUTES: z.coerce
    .number()
    .int()
    .positive({ message: "HEART_REFILL_MINUTES must be a positive integer" }),
  GCLOUD_TTS_API_KEY: z.string().min(1, { message: "GCLOUD_TTS_API_KEY cannot be empty" }),
  GOOGLE_CLOUD_PROJECT_ID: z
    .string()
    .min(1, { message: "GOOGLE_CLOUD_PROJECT_ID cannot be empty" }),
  GCLOUD_TTS_VOICE: z.string().min(1, { message: "GCLOUD_TTS_VOICE cannot be empty" }),
  GCLOUD_TTS_LANGUAGE_CODE: z
    .string()
    .min(1, { message: "GCLOUD_TTS_LANGUAGE_CODE cannot be empty" }),
});

// Consolidated process.env mapping for strict Zod validation
const processEnv = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  GEMINI_TEXT_MODEL: process.env.GEMINI_TEXT_MODEL,
  GEMINI_TTS_MODEL: process.env.GEMINI_TTS_MODEL,
  GEMINI_DAILY_TOKEN_BUDGET: process.env.GEMINI_DAILY_TOKEN_BUDGET,
  GEMINI_DAILY_TTS_BUDGET: process.env.GEMINI_DAILY_TTS_BUDGET,
  SUPABASE_AUDIO_BUCKET: process.env.SUPABASE_AUDIO_BUCKET,
  SIGNED_URL_TTL_SECONDS: process.env.SIGNED_URL_TTL_SECONDS,
  HEART_REFILL_MINUTES: process.env.HEART_REFILL_MINUTES,
  GCLOUD_TTS_API_KEY: process.env.GCLOUD_TTS_API_KEY,
  GOOGLE_CLOUD_PROJECT_ID: process.env.GOOGLE_CLOUD_PROJECT_ID,
  GCLOUD_TTS_VOICE: process.env.GCLOUD_TTS_VOICE,
  GCLOUD_TTS_LANGUAGE_CODE: process.env.GCLOUD_TTS_LANGUAGE_CODE,
};

const isServer = typeof window === "undefined";

let parsedEnv: Record<string, unknown> = {};

if (isServer) {
  // Validate both server-side and client-side variables on the server
  const mergedSchema = clientSchema.merge(serverSchema);
  const result = mergedSchema.safeParse(processEnv);

  if (!result.success) {
    console.error("❌ Invalid environment variables configuration:");
    const formattedErrors = result.error.format();
    Object.entries(formattedErrors).forEach(([key, value]) => {
      const errors = (value as { _errors?: string[] })?._errors;
      if (key !== "_errors" && Array.isArray(errors)) {
        console.error(`  - ${key}: ${errors.join(", ")}`);
      }
    });
    throw new Error("Invalid configuration. Fix the environment variables in .env.local.");
  }

  parsedEnv = result.data;
} else {
  // Validate only client-side environment variables in the browser
  const result = clientSchema.safeParse(processEnv);

  if (!result.success) {
    console.error("❌ Invalid client-side environment variables configuration:");
    const formattedErrors = result.error.format();
    Object.entries(formattedErrors).forEach(([key, value]) => {
      const errors = (value as { _errors?: string[] })?._errors;
      if (key !== "_errors" && Array.isArray(errors)) {
        console.error(`  - ${key}: ${errors.join(", ")}`);
      }
    });
    throw new Error("Invalid client configuration. Check browser environment variables.");
  }

  parsedEnv = result.data;
}

// Proxied exports with client-side access guard
export const env = new Proxy(parsedEnv, {
  get(target, prop: string) {
    if (typeof window !== "undefined" && !prop.startsWith("NEXT_PUBLIC_")) {
      throw new Error(
        `❌ [Security Breach Attempted] Server-only environment variable "${prop}" was accessed on the client.`,
      );
    }
    return target[prop];
  },
}) as z.infer<typeof clientSchema> & z.infer<typeof serverSchema>;
