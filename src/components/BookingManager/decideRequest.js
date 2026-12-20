"use server";

import { refresh } from "next/cache";
import { sendRequestEmail } from "@/lib/email";
import {
  acceptRequest,
  cancelRequest,
  declineRequest,
  markEmailSent,
  markReturned,
} from "@/lib/requests";
import { requireAdmin } from "@/lib/session";
import { textValue } from "@/utils/formData";

const decisions = new Map([
  ["accepted", acceptRequest],
  ["declined", declineRequest],
  ["cancelled", cancelRequest],
  ["returned", markReturned],
]);

const problems = {
  taken: "No copy of this size is free for these dates.",
  past: "The first day has passed, so this can't be accepted.",
  decided: "This request has already been decided. Reload the page.",
  started: "The rental has started, so this can't be cancelled.",
  notAccepted: "This request is no longer accepted. Reload the page.",
  notOut: "This dress isn't on rent. Reload the page.",
};

export async function decideRequest(previousState, formData) {
  await requireAdmin();

  const id = textValue(formData, "id");
  const decision = textValue(formData, "decision");
  const saveDecision = decisions.get(decision);
  if (!saveDecision) return { error: "Choose what to do with this booking." };

  let result;
  try {
    result = await saveDecision(id);
  } catch (error) {
    console.error("Decision not saved:", error.message);
    return { error: "The decision couldn't be saved. Please try again." };
  }
  if (result.problem) return { error: problems[result.problem] };

  // The decision is saved, so a failed email only shows as "Email not sent". Customers aren't
  // emailed about returns.
  if (decision !== "returned") {
    try {
      await sendRequestEmail(decision, result.request);
      await markEmailSent(id, "decisionEmailSent");
    } catch (error) {
      console.error("Decision email not sent:", error.message);
    }
  }

  refresh();
  return {};
}
