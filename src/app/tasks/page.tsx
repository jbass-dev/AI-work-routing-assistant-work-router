import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { complete, start } from "./actions";

export default async function TasksPage() {
  const user = await requireUser();

  const tasks = await db.task.findMany({
    where: {
      businessId: user.businessId,
      ...(user.role === "MANAGER" ? {} : { assigneeId: user.id }),
    },
    include: { request: { select: { text: true } }, assignee: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return (
    <main className="mx-auto w-full max-w-2xl p-8">
      <h1 className="text-2xl font-semibold">Tasks</h1>
      <ul className="mt-6 flex flex-col gap-3">
        {tasks.map((task) => (
          <li key={task.id} className="rounded border p-3">
            <p className="whitespace-pre-wrap">{task.request.text}</p>
            <p className="mt-1 text-sm opacity-70">
              {task.assignee.name} · {task.status.toLowerCase().replace("_", " ")}
              {task.dueDate && ` · due ${task.dueDate.toLocaleDateString("en-US", { timeZone: "UTC" })}`}
            </p>
            {task.completionNote && <p className="mt-2">Note: {task.completionNote}</p>}

            {task.assigneeId === user.id && task.status !== "DONE" && (
              <div className="mt-3 flex flex-col gap-2">
                {task.status === "OPEN" && (
                  <form action={start}>
                    <input type="hidden" name="taskId" value={task.id} />
                    <button className="rounded border px-3 py-1">Start</button>
                  </form>
                )}
                <form action={complete} className="flex gap-2">
                  <input type="hidden" name="taskId" value={task.id} />
                  <input name="note" required maxLength={1000} placeholder="What did you do?" className="flex-1 rounded border p-2" />
                  <button className="rounded border px-3 py-1">Complete</button>
                </form>
              </div>
            )}
          </li>
        ))}
        {tasks.length === 0 && <li>No tasks yet.</li>}
      </ul>
      <Link href="/" className="mt-6 block underline">
        Back
      </Link>
    </main>
  );
}
