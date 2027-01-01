"use server";

import { revalidatePath } from "next/cache";
import { requireManager, requireUser } from "@/lib/session";
import { assignRequest, completeTask, startTask } from "@/lib/workflow";

function field(formData: FormData, name: string) {
  return String(formData.get(name) ?? "").trim();
}

export async function assign(formData: FormData) {
  const manager = await requireManager();
  const due = field(formData, "dueDate");
  const dueDate = due ? new Date(due) : null;
  if (dueDate && Number.isNaN(dueDate.getTime())) throw new Error("Invalid due date");

  await assignRequest(manager, {
    requestId: field(formData, "requestId"),
    assigneeId: field(formData, "assigneeId"),
    dueDate,
  });
  revalidatePath("/requests");
}

export async function start(formData: FormData) {
  const user = await requireUser();
  await startTask(user, field(formData, "taskId"));
  revalidatePath("/tasks");
}

export async function complete(formData: FormData) {
  const user = await requireUser();
  const note = field(formData, "note");
  if (!note || note.length > 1000) throw new Error("Add a note of up to 1000 characters");

  await completeTask(user, field(formData, "taskId"), note);
  revalidatePath("/tasks");
}
