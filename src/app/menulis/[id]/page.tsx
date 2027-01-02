import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/require-user";
import { deleteWriting } from "@/features/writing/actions";
import { analyzeLinguisticInput, getSentences, getWords } from "@/lib/linguistic/analyzer";
import type { LanguageCode } from "@/types/domain";

export default async function WritingDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase } = await requireUser();
  const { data } = await supabase
    .from("writings")
    .select("id, topic, content, language_code")
    .eq("id", id)
    .maybeSingle();
  if (!data) notFound();

  const result = await analyzeLinguisticInput({
    text: data.content,
    language: data.language_code as LanguageCode,
    skillContext: "writing",
  });

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/menulis" className="text-sm underline">Tulis lagi</Link>
      <h1 className="mt-6 text-2xl font-semibold">{data.topic}</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        {getWords(data.content).length} kata · {getSentences(data.content).length} kalimat
      </p>
      <p className="mt-4 whitespace-pre-wrap break-words rounded-lg border border-[var(--line)] bg-white p-5 leading-7">
        {data.content}
      </p>

      <h2 className="mt-10 text-xl font-semibold">Umpan balik</h2>
      {result.observations.length === 0 && <p className="mt-3">Tidak ada pola sederhana yang perlu ditandai.</p>}
      <ul className="mt-3 space-y-2">
        {result.observations.map((item) => (
          <li key={item.id} className="rounded-lg border border-[var(--line)] bg-white p-4">
            <strong>{item.label}</strong>
            <p className="mt-1 text-sm leading-6">{item.explanation}</p>
          </li>
        ))}
      </ul>
      <ul className="mt-4 text-sm text-[var(--muted)]">
        {result.limitations.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <form action={deleteWriting} className="mt-10">
        <input type="hidden" name="id" value={data.id} />
        <button className="text-sm underline">Hapus tulisan ini</button>
      </form>
    </main>
  );
}
