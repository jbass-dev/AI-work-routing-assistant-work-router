"use server";

import { revalidatePath } from "next/cache";
import { unstable_rethrow } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export type RequestState = { error?: string };

export async function submitRequest(_prev: RequestState, formData: FormData): Promise<RequestState> {
  const text = String(formData.get("text") ?? "").trim();
  const submissionKey = String(formData.get("submissionKey") ?? "");

  if (!text || text.length > 2000) {
    return { error: "Describe the request in 1 to 2000 characters." };
  }
  if (!submissionKey || submissionKey.length > 100) {
    return { error: "Reload the page and try again." };
  }

  try {
    // Shop and author come from the session, never from the form.
    const user = await requireUser();
    await db.request.create({
      data: { businessId: user.businessId, createdById: user.id, text, submissionKey },
    });
  } catch (error) {
    unstable_rethrow(error); // let the redirect to /login through
    const alreadySaved =
      error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
    if (!alreadySaved) {
      console.error(error);
      return { error: "Could not save. Your text is still here, so try again." };
    }
  }

  revalidatePath("/requests");
  return {};
}
