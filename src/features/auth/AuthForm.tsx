"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signIn, signUp } from "./actions";

export function AuthForm({ mode }: { mode: "masuk" | "daftar" }) {
  const isSignUp = mode === "daftar";
  const [state, action, pending] = useActionState(isSignUp ? signUp : signIn, { message: "" });
  const field = "mt-1 w-full rounded-lg border border-[var(--line)] bg-white px-4 py-3";

  return (
    <main className="mx-auto max-w-sm px-6 py-16">
      <Link href="/" className="text-xl font-bold tracking-[0.2em]">LINGUORA</Link>
      <h1 className="mt-10 text-3xl font-semibold">{isSignUp ? "Buat akun" : "Masuk"}</h1>
      <form action={action} className="mt-8 space-y-4">
        <label className="block text-sm">
          Email
          <input className={field} name="email" type="email" autoComplete="email" required />
        </label>
        <label className="block text-sm">
          Kata sandi
          <input
            className={field}
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={8}
            required
          />
        </label>
        <button disabled={pending} className="w-full rounded-lg bg-[#183b35] py-3 text-white disabled:opacity-60">
          {pending ? "Memproses..." : isSignUp ? "Daftar" : "Masuk"}
        </button>
        <p role="status" className="text-sm text-[var(--accent)]">{state.message}</p>
      </form>
      <p className="mt-6 text-sm text-[var(--muted)]">
        {isSignUp ? "Sudah punya akun? " : "Belum punya akun? "}
        <Link className="underline" href={isSignUp ? "/masuk" : "/daftar"}>
          {isSignUp ? "Masuk" : "Daftar"}
        </Link>
      </p>
    </main>
  );
}
