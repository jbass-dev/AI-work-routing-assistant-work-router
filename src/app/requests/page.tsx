import { randomUUID } from "node:crypto";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { assign } from "../tasks/actions";
import { RequestForm } from "./request-form";

export default async function RequestsPage() {
  const user = await requireUser();

  // Managers see the whole shop. Employees see only what they submitted.
  const requests = await db.request.findMany({
    where: {
      businessId: user.businessId,
      ...(user.role === "MANAGER" ? {} : { createdById: user.id }),
    },
    include: { createdBy: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const employees =
    user.role === "MANAGER"
      ? await db.user.findMany({
          where: { businessId: user.businessId, role: "EMPLOYEE" },
          select: { id: true, name: true },
          orderBy: { name: "asc" },
        })
      : [];

  // One key per blank form. A new key clears the form after a save.
  const submissionKey = randomUUID();

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Requests</h1>
      <RequestForm key={submissionKey} submissionKey={submissionKey} />
      <ul className="mt-8 flex flex-col gap-3">
        {requests.map((request) => (
          <li key={request.id} className="rounded border p-3">
            <p className="whitespace-pre-wrap">{request.text}</p>
            <p className="mt-1 text-sm opacity-70">
              {request.createdBy.name} · {request.status.toLowerCase()}
            </p>
            {user.role === "MANAGER" && request.status === "NEW" && (
              <form action={assign} className="mt-3 flex flex-wrap items-end gap-2">
                <input type="hidden" name="requestId" value={request.id} />
                <label className="flex flex-col text-sm">
                  Assign to
                  <select name="assigneeId" required className="rounded border bg-background p-2">
                    {employees.map((employee) => (
                      <option key={employee.id} value={employee.id}>
                        {employee.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col text-sm">
                  Due (optional)
                  <input type="date" name="dueDate" className="rounded border p-2" />
                </label>
                <button disabled={employees.length === 0} className="rounded border px-3 py-2 disabled:opacity-50">
                  Assign
                </button>
              </form>
            )}
          </li>
        ))}
        {requests.length === 0 && <li>No requests yet.</li>}
      </ul>
      <Link href="/" className="mt-6 block underline">
        Back
      </Link>
    </main>
  );
}
