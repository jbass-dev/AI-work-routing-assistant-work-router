"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signup, type SignupState } from "./actions";

export default function SignupPage() {
  const [state, formAction, pending] = useActionState<SignupState, FormData>(signup, {});

  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="mb-6 text-2xl font-semibold">Create your shop</h1>
      <form action={formAction} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          Shop name
          <input name="shopName" required maxLength={100} defaultValue={state.values?.shopName} className="rounded border p-2" />
        </label>
        <label className="flex flex-col gap-1">
          Your name
          <input name="name" required maxLength={100} autoComplete="name" defaultValue={state.values?.name} className="rounded border p-2" />
        </label>
        <label className="flex flex-col gap-1">
          Email
          <input name="email" type="email" required autoComplete="email" defaultValue={state.values?.email} className="rounded border p-2" />
        </label>
        <label className="flex flex-col gap-1">
          Password (8+ characters)
          <input name="password" type="password" required minLength={8} maxLength={200} autoComplete="new-password" className="rounded border p-2" />
        </label>
        {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
        <button disabled={pending} className="rounded bg-foreground p-2 text-background disabled:opacity-50">
          {pending ? "Creating..." : "Sign up"}
        </button>
      </form>
      <Link href="/login" className="mt-4 block underline">
        Already have an account? Sign in
      </Link>
    </main>
  );
}
