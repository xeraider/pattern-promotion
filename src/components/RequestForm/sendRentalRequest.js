"use server";

import { z } from "zod";
import { dresses } from "@/data/dresses";
import { MAX_RENTAL_DAYS, MIN_RENTAL_DAYS } from "@/data/rentalSettings";
import { sendNewRequestAlert, sendRequestEmail } from "@/lib/email";
import { isRateLimited } from "@/lib/rateLimit";
import { areDatesFree, createRequest, markEmailSent } from "@/lib/requests";
import { countDays, isDateString, todayInNewZealand } from "@/utils/dates";
import { textValue } from "@/utils/formData";

const FIELDS = ["name", "email", "phone", "address", "message"];

const detailsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(100, "Use 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .max(254, "Use 254 characters or fewer.")
    .pipe(z.email("Enter a valid email address, like john@example.com.")),
  phone: z
    .string()
    .trim()
    .max(30, "Use 30 characters or fewer.")
    .regex(/^\+?[\d\s()-]{6,}$/, "Enter a valid phone number."),
  address: z
    .string()
    .trim()
    .min(1, "Enter your delivery address.")
    .max(500, "Use 500 characters or fewer."),
  message: z.string().trim().max(2000, "Use 2000 characters or fewer."),
});

function getDatesError(from, to) {
  if (!isDateString(from) || !isDateString(to) || from > to) {
    return "Choose your first and last day again.";
  }
  if (from < todayInNewZealand()) return "Your first day has passed. Choose new dates.";
  if (countDays(from, to) < MIN_RENTAL_DAYS) {
    return `Choose at least ${MIN_RENTAL_DAYS} days.`;
  }
  if (countDays(from, to) > MAX_RENTAL_DAYS) {
    return `Choose ${MAX_RENTAL_DAYS} days or fewer.`;
  }
  return null;
}

export async function sendRentalRequest(previousState, formData) {
  // People can't see this field, so only bots fill it in. Pretend it worked.
  if (textValue(formData, "pp-extra")) return { status: "success" };

  const values = Object.fromEntries(
    FIELDS.map((field) => [field, textValue(formData, field)]),
  );
  const from = textValue(formData, "from");
  const to = textValue(formData, "to");
  // Sent back with every problem, so the form knows which dates an error was about.
  const submitted = { values, from, to };

  const dress = dresses.find(({ slug }) => slug === textValue(formData, "slug"));
  if (!dress) return { status: "failed", ...submitted };

  const result = detailsSchema.safeParse(values);
  const datesError = getDatesError(from, to);
  if (!result.success || datesError) {
    const errors = result.success ? {} : z.flattenError(result.error).fieldErrors;
    return { status: "invalid", errors, datesError, ...submitted };
  }

  const request = {
    dressSlug: dress.slug,
    dressName: dress.name,
    from,
    to,
    ...result.data,
  };

  let id;
  try {
    if (await isRateLimited("request", { limit: 10, minutes: 60 })) {
      return { status: "limited", ...submitted };
    }
    if (!(await areDatesFree(dress.slug, from, to))) {
      const datesError = "Some of these dates have just been taken. Choose new dates.";
      return { status: "invalid", datesError, ...submitted };
    }
    id = await createRequest(request);
  } catch (error) {
    console.error("Rental request not saved:", error.message);
    return { status: "failed", ...submitted };
  }

  // The request is saved, so a failed email mustn't make the customer send it again.
  // The two emails are separate, so one failing doesn't stop the other.
  await Promise.all([
    sendRequestEmail("received", request)
      .then(() => markEmailSent(id, "receivedEmailSent"))
      .catch((error) => console.error("Request received email not sent:", error.message)),
    sendNewRequestAlert(request).catch((error) =>
      console.error("New request alert not sent:", error.message),
    ),
  ]);

  return { status: "success" };
}
