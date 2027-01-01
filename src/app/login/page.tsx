"use client";

import Link from "next/link";
import { useActionState } from "react";
import { login, type LoginState } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(login, {});

  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="mb-6 text-2xl font-semibold">Sign in</h1>
      <form action={formAction} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          Email
          <input name="email" type="email" required className="rounded border p-2" />
        </label>
        <label className="flex flex-col gap-1">
          Password
          <input name="password" type="password" required className="rounded border p-2" />
        </label>
        {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
        <button disabled={pending} className="rounded bg-foreground p-2 text-background disabled:opacity-50">
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>
      <Link href="/signup" className="mt-4 block underline">
        New shop? Sign up
      </Link>
    </main>
  );
}
