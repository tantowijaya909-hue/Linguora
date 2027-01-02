"use client";

import { startTransition, useActionState } from "react";
import { submitQuiz, type QuizState } from "./actions";

type Props = { passageId: string; questions: { prompt: string; options: string[] }[] };

export function Quiz({ passageId, questions }: Props) {
  const [state, action, pending] = useActionState(submitQuiz, { message: "" } as QuizState);
  const { outcome } = state;

  return (
    <form
      className="mt-8 space-y-6"
      onSubmit={(event) => {
        // Tidak memakai atribut action agar pilihan tidak direset setelah dikirim.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      }}
    >
      <input type="hidden" name="passageId" value={passageId} />
      {questions.map((question, i) => (
        <fieldset key={question.prompt} className="rounded-lg border border-[var(--line)] bg-white p-4">
          <legend className="font-semibold">{i + 1}. {question.prompt}</legend>
          {question.options.map((option, j) => (
            <label key={option} className="mt-2 flex gap-2">
              <input type="radio" name={`q${i}`} value={j} />
              {option}
            </label>
          ))}
          {outcome && (
            <p className="mt-3 text-sm">
              <strong>{outcome.results[i].correct ? "Benar." : `Salah. Jawaban: ${outcome.results[i].correctOption}.`}</strong>{" "}
              {outcome.results[i].explanation}
            </p>
          )}
        </fieldset>
      ))}
      <button disabled={pending} className="rounded-lg bg-[#183b35] px-6 py-3 text-white disabled:opacity-60">
        {pending ? "Memeriksa..." : "Periksa jawaban"}
      </button>
      <p role="status" className="text-[var(--accent)]">
        {outcome && `Skor: ${outcome.score} dari ${outcome.total}. `}
        {state.message}
      </p>
    </form>
  );
}
