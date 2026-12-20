"use server";

import { savePhoto } from "@/lib/photos";
import { requireAdmin } from "@/lib/session";

const MAX_BYTES = 1000 * 1000;

// The browser always sends a JPEG. These are the bytes every JPEG starts with.
function isJpeg(data) {
  return data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff;
}

export async function uploadPhoto(formData) {
  await requireAdmin();

  const file = formData.get("photo");
  if (!(file instanceof File) || file.size > MAX_BYTES) return {};
  const data = Buffer.from(await file.arrayBuffer());
  if (!isJpeg(data)) return {};

  try {
    return { url: await savePhoto(data) };
  } catch (error) {
    console.error("Photo not saved:", error.message);
    return {};
  }
}
