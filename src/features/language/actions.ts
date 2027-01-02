"use server";

import { redirect } from "next/navigation";
import type { FormState } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/require-user";
import { languagePreferenceSchema } from "@/lib/validation/language";

export async function saveLanguages(_state: FormState, formData: FormData): Promise<FormState> {
  const input = languagePreferenceSchema.safeParse({
    primaryLanguage: formData.get("primaryLanguage"),
    secondaryLanguage: formData.get("secondaryLanguage") || undefined,
  });
  if (!input.success) return { message: "Pilih bahasa utama, dan bahasa kedua yang berbeda." };

  const { supabase, user } = await requireUser();
  const { primaryLanguage, secondaryLanguage } = input.data;
  const rows = [{ user_id: user.id, language_code: primaryLanguage, is_primary: true }];
  if (secondaryLanguage) {
    rows.push({ user_id: user.id, language_code: secondaryLanguage, is_primary: false });
  }

  const removed = await supabase.from("user_languages").delete().eq("user_id", user.id);
  if (removed.error) return { message: `Gagal menyimpan: ${removed.error.message}` };
  const saved = await supabase.from("user_languages").insert(rows);
  if (saved.error) return { message: `Gagal menyimpan: ${saved.error.message}` };

  redirect("/beranda");
}
