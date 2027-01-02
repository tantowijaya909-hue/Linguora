import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/require-user";
import { passages } from "@/features/reading/passages";

export default async function ReadingPage() {
  const { supabase } = await requireUser();
  const languages = await supabase.from("user_languages").select("language_code, is_primary");
  if (languages.error) throw new Error(languages.error.message);
  const primary = languages.data.find((row) => row.is_primary);
  if (!primary) redirect("/bahasa");

  const attempts = await supabase.from("reading_attempts").select("passage_id, score, total");
  if (attempts.error) throw new Error(attempts.error.message);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/beranda" className="text-sm underline">Kembali ke beranda</Link>
      <h1 className="mt-6 text-3xl font-semibold">Reading Lab</h1>
      <ul className="mt-6 space-y-2">
        {passages
          .filter((p) => p.language === primary.language_code)
          .map((p) => {
            const mine = attempts.data.filter((a) => a.passage_id === p.id);
            return (
              <li key={p.id} className="rounded-lg border border-[var(--line)] bg-white p-4">
                <Link href={`/membaca/${p.id}`} className="font-semibold">{p.title}</Link>
                <p className="text-sm text-[var(--muted)]">
                  {mine.length
                    ? `Skor terbaik ${Math.max(...mine.map((a) => a.score))}/${p.questions.length} · ${mine.length} kali dikerjakan`
                    : "Belum dikerjakan"}
                </p>
              </li>
            );
          })}
      </ul>
    </main>
  );
}
