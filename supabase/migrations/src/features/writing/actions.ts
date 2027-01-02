"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/require-user";
import { languageCodeSchema } from "@/lib/validation/language";

const writingSchema = z.object({
  language: languageCodeSchema,
  topic: z.string().trim().min(1).max(200),
  content: z
    .string()
    .transform((value) => value.replace(/\r\n/g, "\n").trim())
    .pipe(z.string().min(1).max(5000)),
});

export async function saveWriting(_state: FormState, formData: FormData): Promise<FormState> {
  const input = writingSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return { message: "Tulisan tidak boleh kosong dan maksimal 5000 karakter." };

  const { supabase, user } = await requireUser();
  const { data, error } = await supabase
    .from("writings")
    .insert({
      user_id: user.id,
      language_code: input.data.language,
      topic: input.data.topic,
      content: input.data.content,
    })
    .select("id")
    .single();

  if (error) return { message: `Gagal menyimpan: ${error.message}` };
  redirect(`/menulis/${data.id}`);
}

export async function deleteWriting(formData: FormData) {
  const id = z.string().uuid().parse(formData.get("id"));
  const { supabase } = await requireUser();
  const { error } = await supabase.from("writings").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/menulis");
  redirect("/menulis");
}
