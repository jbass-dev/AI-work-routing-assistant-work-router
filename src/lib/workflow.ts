import { db } from "@/lib/db";

type Actor = { id: string; businessId: string; role: "MANAGER" | "EMPLOYEE" };

// The rules for moving work along. Every lookup is limited to the actor's shop.

export async function assignRequest(
  actor: Actor,
  input: { requestId: string; assigneeId: string; dueDate: Date | null },
) {
  if (actor.role !== "MANAGER") throw new Error("Only a manager can assign work");

  await db.$transaction(async (tx) => {
    const assignee = await tx.user.findFirst({
      where: { id: input.assigneeId, businessId: actor.businessId, role: "EMPLOYEE" },
    });
    if (!assignee) throw new Error("That employee is not in your shop");

    // Only a NEW request can be claimed, so a second click changes nothing.
    const claimed = await tx.request.updateMany({
      where: { id: input.requestId, businessId: actor.businessId, status: "NEW" },
      data: { status: "ASSIGNED" },
    });
    if (claimed.count === 0) return;

    await tx.task.create({
      data: {
        businessId: actor.businessId,
        requestId: input.requestId,
        assigneeId: assignee.id,
        dueDate: input.dueDate,
      },
    });
  });
}

export async function startTask(actor: Actor, taskId: string) {
  await db.task.updateMany({
    where: { id: taskId, businessId: actor.businessId, assigneeId: actor.id, status: "OPEN" },
    data: { status: "IN_PROGRESS" },
  });
}

export async function completeTask(actor: Actor, taskId: string, completionNote: string) {
  await db.$transaction(async (tx) => {
    // Only the person assigned to the task can finish it.
    const mine = { id: taskId, businessId: actor.businessId, assigneeId: actor.id };
    const done = await tx.task.updateMany({
      where: { ...mine, status: { in: ["OPEN", "IN_PROGRESS"] } },
      data: { status: "DONE", completionNote },
    });
    if (done.count === 0) return;

    const task = await tx.task.findFirstOrThrow({ where: mine });
    await tx.request.updateMany({
      where: { id: task.requestId, businessId: actor.businessId },
      data: { status: "COMPLETED" },
    });
  });
}
