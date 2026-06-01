import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Sasirangan Heritage Color Palette
        sasirangan: {
          yellow: {
            DEFAULT: "var(--sasirangan-yellow)",
            light: "var(--sasirangan-yellow-light)",
            dark: "var(--sasirangan-yellow-dark)",
          },
          green: {
            DEFAULT: "var(--sasirangan-green)",
            light: "var(--sasirangan-green-light)",
            dark: "var(--sasirangan-green-dark)",
          },
          red: {
            DEFAULT: "var(--sasirangan-red)",
            light: "var(--sasirangan-red-light)",
            dark: "var(--sasirangan-red-dark)",
          },
          purple: {
            DEFAULT: "var(--sasirangan-purple)",
            light: "var(--sasirangan-purple-light)",
            dark: "var(--sasirangan-purple-dark)",
          },
          blue: {
            DEFAULT: "var(--sasirangan-blue)",
            light: "var(--sasirangan-blue-light)",
            dark: "var(--sasirangan-blue-dark)",
          },
          brown: {
            DEFAULT: "var(--sasirangan-brown)",
            light: "var(--sasirangan-brown-light)",
            dark: "var(--sasirangan-brown-dark)",
          },
        },
        // App Gamification Colors
        xp: "var(--color-xp)",
        heart: "var(--color-heart)",
        streak: "var(--color-streak)",
        correct: "var(--color-correct)",
        incorrect: "var(--color-incorrect)",
      },
      screens: {
        xs: "360px",
      },
      maxWidth: {
        app: "430px",
      },
    },
  },
  plugins: [],
};

export default config;
