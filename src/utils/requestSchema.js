import { z } from "zod";
import { MAX_FUNCTION_DAYS, MAX_RENTAL_DAYS, MIN_RENTAL_DAYS } from "@/data/rentalSettings";
import { countDays, isDateString, todayInNewZealand } from "@/utils/dates";
import { getRentalDates } from "@/utils/rental";

const PHONE = /^\+?[\d\s()-]{6,}$/;

const customerFields = z.object({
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
    .regex(PHONE, "Enter a valid phone number."),
  message: z.string().trim().max(2000, "Use 2000 characters or fewer."),
});

const address = z.string().trim().max(500, "Use 500 characters or fewer.");

// Only deliveries have an address. One sent with a pickup is dropped, not saved.
function withDeliveryMethod(fields, deliveryAddress) {
  return z.discriminatedUnion(
    "deliveryMethod",
    [
      fields.extend({
        deliveryMethod: z.literal("pickup"),
        address: z.string().transform(() => ""),
      }),
      fields.extend({ deliveryMethod: z.literal("delivery"), address: deliveryAddress }),
    ],
    { error: "Choose pickup or delivery." },
  );
}

export const customerSchema = withDeliveryMethod(
  customerFields,
  address.min(1, "Enter your delivery address."),
);

// For bookings entered in admin, where the phone and address may not be known yet.
const adminBookingFields = customerFields.extend({
  name: z
    .string()
    .trim()
    .min(1, "Enter the customer's name.")
    .max(100, "Use 100 characters or fewer."),
  phone: z
    .string()
    .trim()
    .max(30, "Use 30 characters or fewer.")
    .refine((phone) => phone === "" || PHONE.test(phone), "Enter a valid phone number."),
});

export const adminBookingSchema = withDeliveryMethod(adminBookingFields, address);

// For customers, who choose the days of their function.
export function getFunctionDatesError(functionFrom, functionTo) {
  if (!isDateString(functionFrom) || !isDateString(functionTo) || functionFrom > functionTo) {
    return "Choose your function dates again.";
  }
  if (getRentalDates(functionFrom, functionTo).from < todayInNewZealand()) {
    return "Your function is too soon for us to send the dress. Choose later dates.";
  }
  if (countDays(functionFrom, functionTo) > MAX_FUNCTION_DAYS) {
    return `Choose ${MAX_FUNCTION_DAYS} function days or fewer.`;
  }
  return null;
}

// For bookings entered in admin, which use the first and last day of the rental.
export function getDatesError(from, to) {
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
