import { randomUUID } from "node:crypto";
import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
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
