import Link from "next/link";
import { redirect } from "next/navigation";
import { signOut } from "@/features/auth/actions";
import { requireUser } from "@/features/auth/require-user";

const names: Record<string, string> = { en: "English", id: "Indonesian" };

export default async function DashboardPage() {
  const { supabase, user } = await requireUser();
  const { data, error } = await supabase.from("user_languages").select("language_code, is_primary");

  if (error) throw new Error(error.message);
  if (data.length === 0) redirect("/bahasa");

  const primary = data.find((row) => row.is_primary);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <header className="flex items-center justify-between">
        <span className="text-xl font-bold tracking-[0.2em]">LINGUORA</span>
        <form action={signOut}>
          <button className="text-sm underline">Keluar</button>
        </form>
      </header>
      <h1 className="mt-12 text-3xl font-semibold">Selamat datang</h1>
      <p className="mt-2 text-[var(--muted)]">{user.email}</p>
      <p className="mt-6">
        Bahasa utama: <strong>{names[primary?.language_code ?? ""] ?? "-"}</strong>{" "}
        <Link className="underline" href="/bahasa">Ubah</Link>
      </p>
      <nav className="mt-8 flex flex-wrap gap-3">
        <Link href="/menulis" className="rounded-lg bg-[#183b35] px-6 py-3 text-white">
          Buka Writing Lab
        </Link>
        <Link href="/membaca" className="rounded-lg bg-[#183b35] px-6 py-3 text-white">
          Buka Reading Lab
        </Link>
      </nav>
    </main>
  );
}
