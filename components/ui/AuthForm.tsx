"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { z } from "zod";
import { createBrowserClient } from "@/lib/supabase/client";
import { useUiStore } from "@/stores/uiStore";

// Zod validation schemas
const registerSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter")
    .max(24, "Username maksimal 24 karakter")
    .regex(/^[a-zA-Z0-9_]+$/, "Username hanya boleh alfanumerik dan garis bawah (_)"),
  displayName: z.string().trim().max(50, "Nama tampilan maksimal 50 karakter").optional(),
  motivation: z.string().min(1, "Silakan pilih motivasi belajar Anda"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid"),
  password: z.string().min(6, "Kata sandi minimal 6 karakter"),
});

interface AuthFormProps {
  type: "login" | "register";
}

export default function AuthForm({ type }: AuthFormProps) {
  const router = useRouter();
  const supabase = createBrowserClient();
  const selectedMotivation = useUiStore((state) => state.selectedMotivation) || "";

  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [serverSuccess, setServerSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setServerError(null);
    setServerSuccess(null);

    const formData = new FormData(e.currentTarget);
    const dataObj = Object.fromEntries(formData.entries());

    if (type === "register") {
      // Validate with Zod
      const parseResult = registerSchema.safeParse(dataObj);
      if (!parseResult.success) {
        const fieldErrors: Record<string, string> = {};
        parseResult.error.issues.forEach((issue) => {
          const path = issue.path[0] as string;
          if (!fieldErrors[path]) {
            fieldErrors[path] = issue.message;
          }
        });
        setErrors(fieldErrors);
        setIsLoading(false);
        return;
      }

      const { email, username, displayName, motivation, password } = parseResult.data;

      // Supabase Sign Up with Metadata
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            username: username.toLowerCase(),
            display_name: displayName || username,
            motivation,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Makassar",
          },
        },
      });

      if (error) {
        setServerError(error.message);
        setIsLoading(false);
      } else {
        setServerSuccess("Pendaftaran berhasil! Akun Anda sedang disiapkan...");
        // Wait briefly for triggers and redirect
        setTimeout(() => {
          router.push("/home");
          router.refresh();
        }, 1500);
      }
    } else {
      // Validate with Zod
      const parseResult = loginSchema.safeParse(dataObj);
      if (!parseResult.success) {
        const fieldErrors: Record<string, string> = {};
        parseResult.error.issues.forEach((issue) => {
          const path = issue.path[0] as string;
          if (!fieldErrors[path]) {
            fieldErrors[path] = issue.message;
          }
        });
        setErrors(fieldErrors);
        setIsLoading(false);
        return;
      }

      const { email, password } = parseResult.data;

      // Supabase Sign In
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Translate common Supabase login errors
        if (error.message.includes("Invalid login credentials")) {
          setServerError("Email atau kata sandi yang Anda masukkan salah.");
        } else {
          setServerError(error.message);
        }
        setIsLoading(false);
      } else {
        setServerSuccess("Masuk berhasil! Mengalihkan...");
        setTimeout(() => {
          router.push("/home");
          router.refresh();
        }, 1000);
      }
    }
  };

  return (
    <div className="w-full bg-white dark:bg-[#201914] rounded-3xl p-6 md:p-8 border border-gray-100 dark:border-amber-950/20 shadow-xl transition-all duration-300">
      {/* Branding / Header Section */}
      <div className="flex flex-col items-center mb-6 text-center">
        {/* Mascot / App Brand Icon */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-[#e5a93b] to-[#2d8a57] p-0.5 shadow-md flex items-center justify-center mb-4 transition-transform duration-500 hover:rotate-12">
          <div className="w-full h-full bg-white dark:bg-[#18120e] rounded-[14px] flex items-center justify-center">
            <svg
              className="w-10 h-10 text-[#e5a93b]"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2.5"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-amber-50">
          {type === "register" ? "Daftar Akun Baru" : "Masuk ke Bapandir"}
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-[280px]">
          {type === "register"
            ? "Mulai petualangan seru belajar bahasa Banjar hari ini"
            : "Lanjutkan progres belajar bahasa Banjar Anda"}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Server status alert */}
        {serverError && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-xs text-red-600 dark:text-red-400 flex items-center gap-2.5 animate-fadeIn">
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{serverError}</span>
          </div>
        )}

        {serverSuccess && (
          <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-2.5 animate-fadeIn">
            <svg
              className="w-4 h-4 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{serverSuccess}</span>
          </div>
        )}

        {/* Form Fields */}
        <div className="space-y-3.5">
          {/* USERNAME FIELD (Register Only) */}
          {type === "register" && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <svg
                    className="w-4.5 h-4.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </div>
                <input
                  name="username"
                  type="text"
                  placeholder="masukkan_username"
                  disabled={isLoading}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-gray-50/50 dark:bg-[#1b1511] text-sm text-gray-800 dark:text-amber-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:bg-white dark:focus:bg-[#18120e] focus:ring-2 focus:ring-[#e5a93b]/20 transition-all duration-200 ${
                    errors.username
                      ? "border-red-400 dark:border-red-900/50 focus:border-red-400"
                      : "border-gray-200 dark:border-amber-950/20 focus:border-[#e5a93b]"
                  }`}
                />
              </div>
              {errors.username && (
                <p className="mt-1 text-[11px] text-red-500 dark:text-red-400 font-medium">
                  {errors.username}
                </p>
              )}
            </div>
          )}

          {/* DISPLAY NAME FIELD (Register Only - Optional) */}
          {type === "register" && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Nama Tampilan{" "}
                <span className="text-[10px] text-gray-400 lowercase italic">(opsional)</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <svg
                    className="w-4.5 h-4.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <input
                  name="displayName"
                  type="text"
                  placeholder="Nama Lengkap / Panggilan"
                  disabled={isLoading}
                  className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-gray-50/50 dark:bg-[#1b1511] text-sm text-gray-800 dark:text-amber-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:bg-white dark:focus:bg-[#18120e] focus:ring-2 focus:ring-[#e5a93b]/20 transition-all duration-200 ${
                    errors.displayName
                      ? "border-red-400 dark:border-red-900/50 focus:border-red-400"
                      : "border-gray-200 dark:border-amber-950/20 focus:border-[#e5a93b]"
                  }`}
                />
              </div>
              {errors.displayName && (
                <p className="mt-1 text-[11px] text-red-500 dark:text-red-400 font-medium">
                  {errors.displayName}
                </p>
              )}
            </div>
          )}

          {/* EMAIL FIELD */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Alamat Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
              </div>
              <input
                name="email"
                type="email"
                placeholder="nama@email.com"
                disabled={isLoading}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-gray-50/50 dark:bg-[#1b1511] text-sm text-gray-800 dark:text-amber-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:bg-white dark:focus:bg-[#18120e] focus:ring-2 focus:ring-[#e5a93b]/20 transition-all duration-200 ${
                  errors.email
                    ? "border-red-400 dark:border-red-900/50 focus:border-red-400"
                    : "border-gray-200 dark:border-amber-950/20 focus:border-[#e5a93b]"
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-[11px] text-red-500 dark:text-red-400 font-medium">
                {errors.email}
              </p>
            )}
          </div>

          {/* MOTIVATION FIELD (Register Only) */}
          {type === "register" && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
                Motivasi Belajar
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <svg
                    className="w-4.5 h-4.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                    />
                  </svg>
                </div>
                <select
                  name="motivation"
                  defaultValue={selectedMotivation}
                  disabled={isLoading}
                  className={`w-full pl-10 pr-8 py-2.5 rounded-xl border bg-gray-50/50 dark:bg-[#1b1511] text-sm text-gray-800 dark:text-amber-100 focus:outline-none focus:bg-white dark:focus:bg-[#18120e] focus:ring-2 focus:ring-[#e5a93b]/20 appearance-none transition-all duration-200 ${
                    errors.motivation
                      ? "border-red-400 dark:border-red-900/50 focus:border-red-400"
                      : "border-gray-200 dark:border-amber-950/20 focus:border-[#e5a93b]"
                  }`}
                >
                  <option value="" disabled>
                    Pilih motivasi belajar Anda...
                  </option>
                  <option value="culture">Melestarikan Budaya Banjar</option>
                  <option value="family">Berkomunikasi dengan Keluarga / Teman</option>
                  <option value="travel">Traveling & Wisata Kalsel</option>
                  <option value="language_lover">Hobi & Pecinta Bahasa</option>
                  <option value="other">Lainnya</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
              {errors.motivation && (
                <p className="mt-1 text-[11px] text-red-500 dark:text-red-400 font-medium">
                  {errors.motivation}
                </p>
              )}
            </div>
          )}

          {/* PASSWORD FIELD */}
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1.5">
              Kata Sandi
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
              </div>
              <input
                name="password"
                type="password"
                placeholder="******"
                disabled={isLoading}
                className={`w-full pl-10 pr-4 py-2.5 rounded-xl border bg-gray-50/50 dark:bg-[#1b1511] text-sm text-gray-800 dark:text-amber-100 placeholder-gray-400 dark:placeholder-gray-600 focus:outline-none focus:bg-white dark:focus:bg-[#18120e] focus:ring-2 focus:ring-[#e5a93b]/20 transition-all duration-200 ${
                  errors.password
                    ? "border-red-400 dark:border-red-900/50 focus:border-red-400"
                    : "border-gray-200 dark:border-amber-950/20 focus:border-[#e5a93b]"
                }`}
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-[11px] text-red-500 dark:text-red-400 font-medium">
                {errors.password}
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-6 bg-[#e5a93b] hover:bg-[#c9902c] active:scale-[0.98] text-white font-semibold py-3 px-4 rounded-xl shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#e5a93b]/50 transition-all duration-200 disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
              {/* Spinner */}
              <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
              <span>Memproses...</span>
            </>
          ) : (
            <span>{type === "register" ? "Daftar Akun" : "Masuk"}</span>
          )}
        </button>
      </form>

      {/* Auth Toggle Link */}
      <div className="mt-6 text-center text-xs text-gray-500 dark:text-gray-400">
        {type === "register" ? (
          <p>
            Sudah punya akun?{" "}
            <Link
              href="/login"
              className="text-[#e5a93b] hover:text-[#c9902c] font-semibold underline underline-offset-2 hover:no-underline transition-all duration-200"
            >
              Masuk di sini
            </Link>
          </p>
        ) : (
          <p>
            Belum punya akun?{" "}
            <Link
              href="/register"
              className="text-[#e5a93b] hover:text-[#c9902c] font-semibold underline underline-offset-2 hover:no-underline transition-all duration-200"
            >
              Daftar sekarang
            </Link>
          </p>
        )}
      </div>
    </div>
  );
}
