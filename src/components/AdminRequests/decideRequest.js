"use server";

import { refresh } from "next/cache";
import { sendRequestEmail } from "@/lib/email";
import { acceptRequest, declineRequest, markEmailSent } from "@/lib/requests";
import { requireAdmin } from "@/lib/session";
import { textValue } from "@/utils/formData";

const problems = {
  taken: "These dates are already taken by an accepted request.",
  past: "The first day has passed, so this can't be accepted.",
  decided: "This request has already been decided. Reload the page.",
};

export async function decideRequest(previousState, formData) {
  await requireAdmin();

  const id = textValue(formData, "id");
  const decision = textValue(formData, "decision");
  if (decision !== "accepted" && decision !== "declined") {
    return { error: "Choose Accept or Decline." };
  }

  let result;
  try {
    result = await (decision === "accepted" ? acceptRequest(id) : declineRequest(id));
  } catch (error) {
    console.error("Decision not saved:", error.message);
    return { error: "The decision couldn't be saved. Please try again." };
  }
  if (result.problem) return { error: problems[result.problem] };

  // The decision is saved, so a failed email only shows as "Email not sent".
  try {
    await sendRequestEmail(decision, result.request);
    await markEmailSent(id, "decisionEmailSent");
  } catch (error) {
    console.error("Decision email not sent:", error.message);
  }

  refresh();
  return {};
}
