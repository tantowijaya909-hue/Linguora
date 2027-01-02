"use client";

import { useActionState } from "react";
import { saveLanguages } from "./actions";

export function LanguageForm({ primary, secondary }: { primary: string; secondary: string }) {
  const [state, action, pending] = useActionState(saveLanguages, { message: "" });
  const field = "mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-4 py-3";

  return (
    <form action={action} className="mt-8 space-y-4">
      <label className="block text-sm">
        Bahasa utama yang dipelajari
        <select className={field} name="primaryLanguage" defaultValue={primary}>
          <option value="en">English</option>
          <option value="id">Indonesian</option>
        </select>
      </label>
      <label className="block text-sm">
        Bahasa kedua (opsional)
        <select className={field} name="secondaryLanguage" defaultValue={secondary}>
          <option value="">Tidak ada</option>
          <option value="en">English</option>
          <option value="id">Indonesian</option>
        </select>
      </label>
      <button disabled={pending} className="w-full rounded-lg bg-[#183b35] py-3 text-white disabled:opacity-60">
        {pending ? "Menyimpan..." : "Simpan"}
      </button>
      <p role="status" className="text-sm text-[var(--accent)]">{state.message}</p>
    </form>
  );
}
