"use server";

import { redirect } from "next/navigation";
import { isRateLimited } from "@/lib/rateLimit";
import { createSession, deleteSession, isCorrectPassword } from "@/lib/session";
import { textValue } from "@/utils/formData";

const MAX_PASSWORD_LENGTH = 200;

export async function logIn(previousState, formData) {
  const password = textValue(formData, "password");

  try {
    if (await isRateLimited("login", { limit: 5, minutes: 15 })) {
      return { error: "Too many attempts. Try again in 15 minutes." };
    }
    if (password.length > MAX_PASSWORD_LENGTH || !(await isCorrectPassword(password))) {
      return { error: "That password isn't right." };
    }
    await createSession();
  } catch (error) {
    console.error("Admin login failed:", error.message);
    return { error: "Login isn't working. Check the server log." };
  }

  // Outside the `try`, because `redirect` works by throwing.
  redirect("/admin");
}

export async function logOut() {
  await deleteSession();
  redirect("/admin/login");
}
