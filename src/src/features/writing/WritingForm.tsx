"use client";

import { useActionState, useState } from "react";
import { getSentences, getWords } from "@/lib/linguistic/analyzer";
import type { LanguageCode } from "@/types/domain";
import { saveWriting } from "./actions";

export function WritingForm({ language, topics }: { language: LanguageCode; topics: string[] }) {
  const [state, action, pending] = useActionState(saveWriting, { message: "" });
  const [topic, setTopic] = useState(topics[0]);
  const [content, setContent] = useState("");
  const field = "mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-4 py-3";

  return (
    <form action={action} className="mt-6 space-y-4">
      <input type="hidden" name="language" value={language} />
      <label className="block text-sm">
        Topik
        <select className={field} name="topic" value={topic} onChange={(e) => setTopic(e.target.value)}>
          {topics.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        Tulisanmu
        <textarea
          className={`${field} min-h-64 leading-7`}
          name="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          maxLength={5000}
          required
        />
      </label>
      <p className="text-sm text-[var(--muted)]">
        {getWords(content).length} kata · {getSentences(content).length} kalimat
      </p>
      <button disabled={pending} className="rounded-lg bg-[#183b35] px-6 py-3 text-white disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan dan periksa"}
      </button>
      <p role="status" className="text-sm text-[var(--accent)]">{state.message}</p>
    </form>
  );
}
