"use server";

import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/session";

export type SignupState = {
  error?: string;
  values?: { shopName: string; name: string; email: string };
};

export async function signup(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const shopName = String(formData.get("shopName") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const values = { shopName, name, email };

  // The browser checks these too, but only the server's checks can be trusted.
  if (!shopName || !name || shopName.length > 100 || name.length > 100) {
    return { error: "Enter a shop name and your name (100 characters max).", values };
  }
  if (!email.includes("@") || email.length > 200) {
    return { error: "Enter a valid email.", values };
  }
  if (password.length < 8 || password.length > 200) {
    return { error: "Password must be 8 to 200 characters.", values };
  }

  let userId: string;
  try {
    // One nested write: the shop and its manager are both saved, or neither is.
    // The role is set here and never read from the form.
    const business = await db.business.create({
      data: {
        name: shopName,
        users: {
          create: { name, email, passwordHash: hashPassword(password), role: "MANAGER" },
        },
      },
      select: { users: { select: { id: true } } },
    });
    userId = business.users[0].id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "That email already has an account.", values };
    }
    throw error;
  }

  await createSession(userId);
  redirect("/");
}
