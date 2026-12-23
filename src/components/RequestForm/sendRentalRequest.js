"use server";

import { z } from "zod";
import { findRentableDress } from "@/lib/dresses";
import { sendNewRequestAlert, sendRequestEmail } from "@/lib/email";
import { isRateLimited } from "@/lib/rateLimit";
import { areDatesFree, createRequest, markEmailSent } from "@/lib/requests";
import { countDays } from "@/utils/dates";
import { textValue } from "@/utils/formData";
import { getRentalDates, getTotalPrice } from "@/utils/rental";
import { customerSchema, getFunctionDatesError } from "@/utils/requestSchema";

const FIELDS = ["name", "email", "phone", "deliveryMethod", "address", "message"];

export async function sendRentalRequest(previousState, formData) {
  // People can't see this field, so only bots fill it in. Pretend it worked.
  if (textValue(formData, "pp-extra")) return { status: "success" };

  const values = Object.fromEntries(
    FIELDS.map((field) => [field, textValue(formData, field)]),
  );
  const slug = textValue(formData, "slug");
  const size = textValue(formData, "size");
  const functionFrom = textValue(formData, "functionFrom");
  const functionTo = textValue(formData, "functionTo");
  // Sent back with every problem, so the form knows which size and dates an error was
  // about.
  const submitted = { values, size, functionFrom, functionTo };

  const result = customerSchema.safeParse(values);
  const datesError = getFunctionDatesError(functionFrom, functionTo);
  if (!result.success || datesError) {
    const errors = result.success ? {} : z.flattenError(result.error).fieldErrors;
    return { status: "invalid", errors, datesError, ...submitted };
  }

  const { from, to } = getRentalDates(functionFrom, functionTo);
  let id;
  let request;
  try {
    if (await isRateLimited("request", { limit: 10, minutes: 60 })) {
      return { status: "limited", ...submitted };
    }
    const dress = await findRentableDress(slug, size);
    if (!dress) return { status: "failed", ...submitted };
    if (!(await areDatesFree(slug, size, from, to))) {
      const datesError = "Some of these dates have just been taken. Choose new dates.";
      return { status: "invalid", datesError, ...submitted };
    }
    request = {
      dressSlug: slug,
      dressName: dress.name,
      size,
      from,
      to,
      functionFrom,
      functionTo,
      // Worked out here, so the price can't be changed in the browser.
      totalPrice: getTotalPrice(dress, countDays(functionFrom, functionTo)),
      ...result.data,
    };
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
