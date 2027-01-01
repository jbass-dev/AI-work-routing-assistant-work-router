"use client";

import { useActionState, useState } from "react";
import { submitRequest, type RequestState } from "./actions";

export function RequestForm({ submissionKey }: { submissionKey: string }) {
  const [state, formAction, pending] = useActionState<RequestState, FormData>(submitRequest, {});
  const [text, setText] = useState("");

  return (
    <form action={formAction} className="mt-4 flex flex-col gap-3">
      <input type="hidden" name="submissionKey" value={submissionKey} />
      <label className="flex flex-col gap-1">
        What needs attention?
        <textarea
          name="text"
          required
          maxLength={2000}
          rows={4}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="rounded border p-2"
        />
      </label>
      {state.error && <p role="alert" className="text-red-600">{state.error}</p>}
      <button disabled={pending} className="self-start rounded bg-foreground px-4 py-2 text-background disabled:opacity-50">
        {pending ? "Sending..." : "Submit request"}
      </button>
    </form>
  );
}
