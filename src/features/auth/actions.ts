"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { credentialsSchema } from "./schema";

export type FormState = { message: string };

function readCredentials(formData: FormData) {
  return credentialsSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
}

export async function signUp(_state: FormState, formData: FormData): Promise<FormState> {
  const input = readCredentials(formData);
  if (!input.success) return { message: input.error.issues[0].message };

  const origin = (await headers()).get("origin");
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    ...input.data,
    options: { emailRedirectTo: `${origin}/auth/callback` },
  });

  if (error) return { message: `Gagal mendaftar: ${error.message}` };
  // Tanpa sesi berarti Supabase meminta konfirmasi email.
  if (!data.session) return { message: "Cek email Anda untuk mengonfirmasi akun." };
  redirect("/bahasa");
}

export async function signIn(_state: FormState, formData: FormData): Promise<FormState> {
  const input = readCredentials(formData);
  if (!input.success) return { message: input.error.issues[0].message };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);

  if (error) return { message: "Email atau kata sandi salah, atau email belum dikonfirmasi." };
  redirect("/beranda");
}

export async function signOut() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/masuk");
}
