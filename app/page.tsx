export default function Home() {
  return (
    <div className="app-shell">
      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-background text-foreground">
        <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-sasirangan-yellow to-sasirangan-green bg-clip-text text-transparent">
          Bapandir
        </h1>
        <p className="text-lg text-foreground/80 max-w-sm leading-relaxed mb-8">
          Aplikasi Pembelajaran Bahasa Banjar bergaya Duolingo.
        </p>

        {/* Sasirangan Color Swatches for Verification */}
        <div className="grid grid-cols-2 gap-3 w-full max-w-xs mb-8">
          <div className="p-3 rounded-lg bg-sasirangan-yellow-light text-sasirangan-yellow-dark font-semibold text-sm">
            Kunyit (Yellow)
          </div>
          <div className="p-3 rounded-lg bg-sasirangan-green-light text-sasirangan-green-dark font-semibold text-sm">
            Daun Suji (Green)
          </div>
          <div className="p-3 rounded-lg bg-sasirangan-red-light text-sasirangan-red-dark font-semibold text-sm">
            Sapu Angin (Red)
          </div>
          <div className="p-3 rounded-lg bg-sasirangan-purple-light text-sasirangan-purple-dark font-semibold text-sm">
            Gandaria (Purple)
          </div>
        </div>

        <div className="py-2.5 px-5 border border-sasirangan-yellow/20 rounded-xl bg-sasirangan-yellow-light/10 text-sasirangan-yellow font-medium shadow-sm animate-pulse">
          🚀 Tailwind CSS & Sasirangan Colors Aktif!
        </div>
      </main>
    </div>
  );
}
