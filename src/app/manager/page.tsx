import Link from "next/link";
import { db } from "@/lib/db";
import { requireManager } from "@/lib/session";

export default async function ManagerPage() {
  const manager = await requireManager();

  // Always filter by the signed-in user's shop.
  const team = await db.user.findMany({
    where: { businessId: manager.businessId },
    select: { id: true, name: true, role: true },
    orderBy: { name: "asc" },
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Team</h1>
      <ul className="mt-4 list-disc pl-5">
        {team.map((person) => (
          <li key={person.id}>
            {person.name} ({person.role.toLowerCase()})
          </li>
        ))}
      </ul>
      <Link href="/" className="mt-6 block underline">
        Back
      </Link>
    </main>
  );
}
