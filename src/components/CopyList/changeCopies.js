"use server";

import { updateTag } from "next/cache";
import { MAX_COPIES_PER_SIZE, SIZES } from "@/data/dressOptions";
import { addCopies, retireCopy, setCopyInCare } from "@/lib/dresses";
import { requireAdmin } from "@/lib/session";
import { textValue } from "@/utils/formData";

const problems = {
  missing: "This has changed since you opened it. Reload the page.",
  rented: "This copy has a current or upcoming rental, so it can't be deleted.",
};

const changes = new Map([
  ["care", (id) => setCopyInCare(id, true)],
  ["available", (id) => setCopyInCare(id, false)],
  ["retire", retireCopy],
]);

async function save(change) {
  let result;
  try {
    result = await change();
  } catch (error) {
    console.error("Copies not changed:", error.message);
    return { error: "The change couldn't be saved. Please try again." };
  }
  if (result.problem) return { error: problems[result.problem] };

  // The site lists the sizes we own. This also reloads the admin page.
  updateTag("dresses");
  return {};
}

export async function changeCopy(previousState, formData) {
  await requireAdmin();
  const change = changes.get(textValue(formData, "change"));
  if (!change) return { error: "Choose what to change." };
  return save(() => change(textValue(formData, "id")));
}

export async function addMoreCopies(previousState, formData) {
  await requireAdmin();
  const size = textValue(formData, "size");
  const quantity = Number(textValue(formData, "quantity"));
  if (!SIZES.includes(size)) return { error: "Choose a size." };
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_COPIES_PER_SIZE) {
    return { error: `Add 1 to ${MAX_COPIES_PER_SIZE} copies.` };
  }
  return save(() => addCopies(textValue(formData, "slug"), size, quantity));
}
