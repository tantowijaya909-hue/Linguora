"use server";

import { requireUser } from "@/features/auth/require-user";
import { grade } from "./grade";
import { passages } from "./passages";

export type QuizState = { message: string; outcome?: ReturnType<typeof grade> };

export async function submitQuiz(_state: QuizState, formData: FormData): Promise<QuizState> {
  const passage = passages.find((p) => p.id === formData.get("passageId"));
  if (!passage) return { message: "Teks tidak ditemukan." };

  const answers = passage.questions.map((_, i) => {
    const value = formData.get(`q${i}`);
    return value === null ? -1 : Number(value);
  });
  if (answers.includes(-1)) return { message: "Jawab semua pertanyaan dulu." };

  const { supabase, user } = await requireUser();
  const outcome = grade(passage, answers);
  const { error } = await supabase.from("reading_attempts").insert({
    user_id: user.id,
    passage_id: passage.id,
    score: outcome.score,
    total: outcome.total,
  });

  return { outcome, message: error ? `Skor tidak tersimpan: ${error.message}` : "" };
}
