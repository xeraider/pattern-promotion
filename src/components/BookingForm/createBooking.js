"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getDressForAdmin } from "@/lib/dresses";
import { sendRequestEmail } from "@/lib/email";
import { createAcceptedBooking, markEmailSent } from "@/lib/requests";
import { requireAdmin } from "@/lib/session";
import { textValue } from "@/utils/formData";
import { adminBookingSchema, getDatesError } from "@/utils/requestSchema";

const FIELDS = ["name", "email", "phone", "deliveryMethod", "address", "message"];

export async function createBooking(previousState, formData) {
  await requireAdmin();

  const result = adminBookingSchema.safeParse(
    Object.fromEntries(FIELDS.map((field) => [field, textValue(formData, field)])),
  );
  const from = textValue(formData, "from");
  const to = textValue(formData, "to");
  // Sent as "<size>:<slug>".
  const [size, slug = ""] = textValue(formData, "item").split(":");

  const errors = result.success ? {} : z.flattenError(result.error).fieldErrors;
  const datesError = getDatesError(from, to);
  if (datesError) errors.dates = [datesError];
  if (!slug) errors.item = ["Choose a rental item."];
  if (Object.keys(errors).length > 0) {
    return { errors, message: "Check the fields marked above." };
  }

  let saved;
  try {
    const dress = await getDressForAdmin(slug);
    if (!dress) return { errors: { item: ["This item no longer exists."] } };
    saved = await createAcceptedBooking({
      dressSlug: slug,
      dressName: dress.name,
      size,
      from,
      to,
      ...result.data,
    });
  } catch (error) {
    console.error("Booking not saved:", error.message);
    return { message: "The booking couldn't be saved. Please try again." };
  }
  if (saved.problem) {
    return { errors: { dates: ["No copy of this size is free for these dates."] } };
  }

  // The booking is saved, so a failed email only shows as "Email not sent".
  const id = saved.request._id.toString();
  try {
    await sendRequestEmail("accepted", saved.request);
    await markEmailSent(id, "decisionEmailSent");
  } catch (error) {
    console.error("Booking email not sent:", error.message);
  }

  redirect(`/admin/bookings/${id}`);
}
