import "server-only";
import { headers } from "next/headers";
import { getDb } from "@/lib/db";

// Counts this attempt and says whether the visitor has now made too many.
// The IP address comes from a header that the host must set itself, or it can be faked.
export async function isRateLimited(action, { limit, minutes }) {
  const forwardedFor = (await headers()).get("x-forwarded-for");
  const ip = forwardedFor?.split(",")[0].trim().slice(0, 64) || "unknown";
  const windowMs = minutes * 60 * 1000;
  const windowNumber = Math.floor(Date.now() / windowMs);

  const db = await getDb();
  const { count } = await db.collection("rateLimits").findOneAndUpdate(
    { _id: `${action}:${ip}:${windowNumber}` },
    {
      $inc: { count: 1 },
      $setOnInsert: { expiresAt: new Date((windowNumber + 1) * windowMs) },
    },
    { upsert: true, returnDocument: "after" },
  );
  return count > limit;
}
