import { requireUser } from "@/features/auth/require-user";
import { LanguageForm } from "@/features/language/LanguageForm";

export default async function LanguagePage() {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("user_languages").select("language_code, is_primary");

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <h1 className="text-3xl font-semibold">Pilih bahasa</h1>
      <LanguageForm
        primary={data?.find((row) => row.is_primary)?.language_code ?? "en"}
        secondary={data?.find((row) => !row.is_primary)?.language_code ?? ""}
      />
    </main>
  );
}
