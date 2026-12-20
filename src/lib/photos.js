import "server-only";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";

const DAY_IN_MS = 24 * 60 * 60 * 1000;
const PHOTO_URL = /^\/api\/photos\/([0-9a-f]{24})$/;

// The id in an uploaded photo's URL, or null for photos kept in public/images/products.
function photoId(url) {
  const id = url.match(PHOTO_URL)?.[1];
  return id ? new ObjectId(id) : null;
}

function photoIds(urls) {
  return urls.map(photoId).filter((id) => id !== null);
}

// Saves a photo for one day. Saving the dress that uses it keeps it for good.
export async function savePhoto(data) {
  await requireAdmin();
  const { insertedId } = await (await getDb()).collection("photos").insertOne({
    data,
    expiresAt: new Date(Date.now() + DAY_IN_MS),
  });
  return `/api/photos/${insertedId}`;
}

// Public: these are the dress photos on the site.
export async function getPhoto(id) {
  if (!/^[0-9a-f]{24}$/.test(id)) return null;
  const photo = await (await getDb()).collection("photos").findOne({ _id: new ObjectId(id) });
  return photo?.data.buffer ?? null;
}

// False if an uploaded photo no longer exists, because the form was open for over a day.
export async function keepPhotos(db, urls, session) {
  const ids = photoIds(urls);
  const { matchedCount } = await db
    .collection("photos")
    .updateMany({ _id: { $in: ids } }, { $unset: { expiresAt: "" } }, { session });
  return matchedCount === ids.length;
}

export async function deletePhotos(db, urls, session) {
  await db.collection("photos").deleteMany({ _id: { $in: photoIds(urls) } }, { session });
}
