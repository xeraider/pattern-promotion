import { z } from "zod";
import { MAX_RENTAL_DAYS, MIN_RENTAL_DAYS } from "@/data/rentalSettings";
import { countDays, isDateString, todayInNewZealand } from "@/utils/dates";

const PHONE = /^\+?[\d\s()-]{6,}$/;

export const customerSchema = z.object({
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
  address: z
    .string()
    .trim()
    .min(1, "Enter your delivery address.")
    .max(500, "Use 500 characters or fewer."),
  message: z.string().trim().max(2000, "Use 2000 characters or fewer."),
});

// For bookings entered in admin, where the phone and address may not be known yet.
export const adminBookingSchema = customerSchema.extend({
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
  address: z.string().trim().max(500, "Use 500 characters or fewer."),
});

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
