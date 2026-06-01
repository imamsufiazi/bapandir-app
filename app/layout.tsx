import type { Metadata } from "next";
import { ThemeSync } from "@/components/layout";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bapandir — Belajar Bahasa Banjar",
  description: "Web app pembelajaran bahasa Banjar bergaya Duolingo.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            /* eslint-disable-next-line @typescript-eslint/naming-convention */
            __html: `
              try {
                const persisted = localStorage.getItem('bapandir-ui-store');
                if (persisted) {
                  const parsed = JSON.parse(persisted);
                  if (parsed && parsed.state && parsed.state.theme === 'light') {
                    document.documentElement.classList.remove('dark');
                  } else {
                    document.documentElement.classList.add('dark');
                  }
                } else {
                  document.documentElement.classList.add('dark');
                }
              } catch (e) {
                document.documentElement.classList.add('dark');
              }
            `,
          }}
        />
      </head>
      <body>
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
