import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/features/auth/require-user";
import { topics } from "@/features/writing/topics";
import { WritingForm } from "@/features/writing/WritingForm";
import type { LanguageCode } from "@/types/domain";

export default async function WritingPage() {
  const { supabase } = await requireUser();
  const languages = await supabase.from("user_languages").select("language_code, is_primary");
  if (languages.error) throw new Error(languages.error.message);
  const primary = languages.data.find((row) => row.is_primary);
  if (!primary) redirect("/bahasa");
  const language = primary.language_code as LanguageCode;

  const history = await supabase
    .from("writings")
    .select("id, topic, created_at")
    .order("created_at", { ascending: false })
    .limit(20);
  if (history.error) throw new Error(history.error.message);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/beranda" className="text-sm underline">Kembali ke beranda</Link>
      <h1 className="mt-6 text-3xl font-semibold">Writing Lab</h1>
      <WritingForm language={language} topics={topics[language]} />
      <h2 className="mt-12 text-xl font-semibold">Riwayat</h2>
      {history.data.length === 0 && <p className="mt-3 text-[var(--muted)]">Belum ada tulisan.</p>}
      <ul className="mt-3 space-y-2">
        {history.data.map((item) => (
          <li key={item.id} className="rounded-lg border border-[var(--line)] bg-white p-4">
            <Link href={`/menulis/${item.id}`}>{item.topic}</Link>
            <p className="text-sm text-[var(--muted)]">
              {new Date(item.created_at).toLocaleDateString("id-ID", { dateStyle: "long", timeZone: "Asia/Jakarta" })}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
