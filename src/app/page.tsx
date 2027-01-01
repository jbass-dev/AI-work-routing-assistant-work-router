import Link from "next/link";
import { logout } from "@/app/login/actions";
import { requireUser } from "@/lib/session";

export default async function Home() {
  const user = await requireUser();

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">{user.business.name}</h1>
      <p className="mt-2">
        Signed in as {user.name} ({user.role.toLowerCase()})
      </p>
      <Link href="/requests" className="mt-4 block underline">
        Requests
      </Link>
      <Link href="/tasks" className="mt-4 block underline">
        Tasks
      </Link>
      {user.role === "MANAGER" && (
        <Link href="/manager" className="mt-4 block underline">
          Manager page
        </Link>
      )}
      <form action={logout} className="mt-6">
        <button className="rounded border px-4 py-2">Sign out</button>
      </form>
    </main>
  );
}
