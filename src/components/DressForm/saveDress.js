"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { MAX_COPIES_PER_SIZE, MAX_PHOTOS, MEASUREMENTS, SIZES } from "@/data/dressOptions";
import { createDress, updateDress } from "@/lib/dresses";
import { requireAdmin } from "@/lib/session";
import { textValue } from "@/utils/formData";

const FIELDS = ["name", "sku", "colour", "material", "fit", "stretch", "dailyRate", "extraDayFee"];
const STRETCH = { "": null, yes: true, no: false };

const optionalText = z
  .string()
  .trim()
  .max(60, "Use 60 characters or fewer.")
  .transform((value) => value || null);

// Saved in cents, or null when left empty.
const optionalPrice = z
  .string()
  .trim()
  .regex(/^(\d{1,4}(\.\d{1,2})?)?$/, "Enter an amount, like 85 or 85.50.")
  .transform((value) => (value === "" ? null : Math.round(Number(value) * 100)))
  .refine((cents) => cents !== 0, "Enter more than 0, or leave it empty.");

const detailsSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(100, "Use 100 characters or fewer."),
  sku: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{1,20}$/, "Use up to 20 letters, numbers and dashes."),
  colour: z.string().trim().min(1, "Enter a colour.").max(60, "Use 60 characters or fewer."),
  material: optionalText,
  fit: optionalText,
  stretch: z.enum(["", "yes", "no"]).transform((value) => STRETCH[value]),
  // The fixed rental price. The name is from when dresses were priced per day.
  dailyRate: optionalPrice,
  extraDayFee: optionalPrice,
  photos: z
    .array(z.string().regex(/^\/(api\/photos|images\/products)\/[\w./%-]+$/))
    .min(1, "Add at least one photo.")
    .max(MAX_PHOTOS, `Use ${MAX_PHOTOS} photos or fewer.`),
});

const problems = {
  sku: { errors: { sku: ["Another item already uses this SKU."] } },
  name: { errors: { name: ["Another item already has this name."] } },
  photos: { message: "A photo has expired. Remove the new photos and add them again." },
  missing: { message: "This item no longer exists." },
};

// "Rosé Wrap Dress" becomes "rose-wrap-dress".
function toSlug(name) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Only sizes with at least one measurement are kept. Returns null if one isn't a number.
function readMeasurements(formData) {
  const measurements = {};
  for (const size of SIZES) {
    const values = {};
    for (const { key } of MEASUREMENTS) {
      const text = textValue(formData, `${key}-${size}`).trim();
      if (text === "") continue;
      if (!/^\d{1,3}(\.\d{1,2})?$/.test(text) || Number(text) === 0) return null;
      values[key] = Number(text);
    }
    if (Object.keys(values).length > 0) measurements[size] = values;
  }
  return measurements;
}

// The number of copies of each size. Returns null if one isn't a number or is too high.
function readQuantities(formData) {
  const quantities = {};
  for (const size of SIZES) {
    const text = textValue(formData, `copies-${size}`).trim();
    if (text === "") continue;
    if (!/^\d{1,2}$/.test(text) || Number(text) > MAX_COPIES_PER_SIZE) return null;
    if (Number(text) > 0) quantities[size] = Number(text);
  }
  return quantities;
}

// Adds a dress, or changes the one named in the "slug" field.
export async function saveDress(previousState, formData) {
  await requireAdmin();

  const result = detailsSchema.safeParse({
    ...Object.fromEntries(FIELDS.map((field) => [field, textValue(formData, field)])),
    photos: formData.getAll("photos"),
  });
  const measurements = readMeasurements(formData);
  const quantities = readQuantities(formData);

  const errors = result.success ? {} : z.flattenError(result.error).fieldErrors;
  if (!measurements) errors.sizes = ["Enter measurements as numbers, like 34 or 34.5."];
  if (!quantities) errors.sizes = [`Enter 0 to ${MAX_COPIES_PER_SIZE} copies of each size.`];
  // The slug is made from the name once, and never changes after that.
  const existingSlug = textValue(formData, "slug");
  const slug = existingSlug || toSlug(textValue(formData, "name"));
  if (!slug) errors.name ??= ["Use some letters or numbers in the name."];
  if (Object.keys(errors).length > 0) {
    return { errors, message: "Check the fields marked above." };
  }

  const details = {
    ...result.data,
    measurements,
    isHidden: textValue(formData, "isHidden") === "on",
  };

  let saved;
  try {
    saved = existingSlug
      ? await updateDress(slug, details)
      : await createDress(slug, details, quantities);
  } catch (error) {
    console.error("Dress not saved:", error.message);
    return { message: "The item couldn't be saved. Please try again." };
  }
  if (saved.problem) return problems[saved.problem];

  // Shows the change on the site straight away.
  updateTag("dresses");
  if (!existingSlug) redirect("/admin/stock");
  return { isSaved: true };
}
