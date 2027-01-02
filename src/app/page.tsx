import Link from "next/link";
const labs = [
  { name: "Reading Lab", detail: "Membaca, memahami, menafsirkan, dan menghubungkan gagasan." },
  { name: "Listening Lab", detail: "Melatih pemahaman makna, detail, inferensi, dan konteks ujaran." },
  { name: "Writing Lab", detail: "Mengembangkan gagasan, menyusun teks, dan merevisi secara sadar." },
  { name: "Speaking Lab", detail: "Melatih produksi ujaran, kelancaran, interaksi, dan perbaikan diri." },
];

export default function HomePage() {
  return (
    <main className="mx-auto min-h-screen max-w-6xl px-6 py-12">
      <header className="mb-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold tracking-[0.2em]">LINGUORA</Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/masuk">Masuk</Link>
          <Link href="/daftar" className="rounded-full bg-[#183b35] px-4 py-2 text-white">
            Daftar
          </Link>
        </nav>
      </header>

      <section className="max-w-3xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
          Language acquisition environment
        </p>
        <h1 className="text-5xl font-semibold leading-tight tracking-tight md:text-6xl">
          Build a language habit. Internalize the language.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted)]">
          LINGUORA menghubungkan paparan bahasa, pemrosesan, produksi, umpan balik,
          dan refleksi dalam satu lingkungan belajar jangka panjang.
        </p>
      </section>

      <section className="mt-16 grid gap-4 md:grid-cols-2">
        {labs.map((lab, index) => (
          <article key={lab.name} className="rounded-2xl border border-[var(--line)] bg-white p-7">
            <p className="mb-8 text-sm text-[var(--muted)]">0{index + 1} / LAB</p>
            <h2 className="text-2xl font-semibold">{lab.name}</h2>
            <p className="mt-3 leading-7 text-[var(--muted)]">{lab.detail}</p>
          </article>
        ))}
      </section>

      <section className="mt-12 rounded-2xl bg-[#183b35] p-8 text-white">
        <p className="text-sm uppercase tracking-[0.2em] text-white/65">Development principle</p>
        <h2 className="mt-3 text-2xl font-semibold">Observe → Analyze → Personalize → Practice → Reassess</h2>
        <p className="mt-3 max-w-3xl leading-7 text-white/75">
          Profil bahasa dibangun dari bukti yang terkumpul dari waktu ke waktu.
          Sistem tidak menyimpulkan kemampuan atau perubahan neurologis dari satu aktivitas.
        </p>
      </section>

      <footer className="mt-16 border-t border-[var(--line)] pt-6 text-sm text-[var(--muted)]">
        LINGUORA · Personal language development environment
      </footer>
    </main>
  );
}
