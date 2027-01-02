import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/features/auth/require-user";
import { passages } from "@/features/reading/passages";
import { Quiz } from "@/features/reading/Quiz";

export default async function PassagePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  await requireUser();
  const passage = passages.find((p) => p.id === id);
  if (!passage) notFound();

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/membaca" className="text-sm underline">Daftar bacaan</Link>
      <h1 className="mt-6 text-2xl font-semibold">{passage.title}</h1>
      <p className="mt-4 rounded-lg border border-[var(--line)] bg-white p-5 leading-8" lang={passage.language}>
        {passage.text}
      </p>
      {/* Kunci jawaban tidak dikirim ke browser sebelum diperiksa. */}
      <Quiz
        passageId={passage.id}
        questions={passage.questions.map(({ prompt, options }) => ({ prompt, options }))}
      />
    </main>
  );
}
