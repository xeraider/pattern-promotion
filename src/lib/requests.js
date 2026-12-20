import "server-only";
import { ObjectId } from "mongodb";
import { GAP_DAYS } from "@/data/rentalSettings";
import { getClient, getDb } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { addDays, listDays, todayInNewZealand } from "@/utils/dates";

const DUPLICATE_KEY = 11000;
const MAX_DECIDED_SHOWN = 100;

// There is one of each dress, so a dress and a day make a unique id. MongoDB refuses a
// second document with the same id, which is what stops two rentals overlapping.
function bookedDayIds(slug, from, to) {
  return listDays(from, addDays(to, GAP_DAYS)).map((day) => `${slug}:${day}`);
}

// Days that can't be part of a new request. This includes the days just before a rental,
// because the new rental's own gap days would run into it.
export async function getUnavailableDays(slug) {
  const db = await getDb();
  const booked = await db
    .collection("bookedDays")
    .find({ dressSlug: slug, day: { $gte: todayInNewZealand() } })
    .toArray();

  const days = booked.flatMap(({ day }) => listDays(addDays(day, -GAP_DAYS), day));
  return [...new Set(days)].sort();
}

export async function areDatesFree(slug, from, to) {
  const db = await getDb();
  const taken = await db
    .collection("bookedDays")
    .findOne({ _id: { $in: bookedDayIds(slug, from, to) } });
  return taken === null;
}

export async function createRequest(details) {
  const db = await getDb();
  const { insertedId } = await db.collection("requests").insertOne({
    ...details,
    status: "pending",
    createdAt: new Date(),
    decidedAt: null,
    receivedEmailSent: false,
    decisionEmailSent: false,
  });
  return insertedId.toString();
}

// `field` is "receivedEmailSent" or "decisionEmailSent".
export async function markEmailSent(id, field) {
  const db = await getDb();
  await db
    .collection("requests")
    .updateOne({ _id: new ObjectId(id) }, { $set: { [field]: true } });
}

// Pending requests are soonest first. Decided ones are newest first.
export async function listRequests() {
  await requireAdmin();
  const requests = (await getDb()).collection("requests");

  const [pending, accepted, declined, cancelled] = await Promise.all([
    requests.find({ status: "pending" }).sort({ from: 1, createdAt: 1 }).toArray(),
    requests.find({ status: "accepted" }).sort({ from: -1 }).limit(MAX_DECIDED_SHOWN).toArray(),
    requests.find({ status: "declined" }).sort({ decidedAt: -1 }).limit(MAX_DECIDED_SHOWN).toArray(),
    requests.find({ status: "cancelled" }).sort({ cancelledAt: -1 }).limit(MAX_DECIDED_SHOWN).toArray(),
  ]);

  const withStringId = ({ _id, ...request }) => ({ id: _id.toString(), ...request });
  return {
    pending: pending.map(withStringId),
    accepted: accepted.map(withStringId),
    declined: declined.map(withStringId),
    cancelled: cancelled.map(withStringId),
  };
}

// The filter includes "pending", so a request can only be decided once.
function setDecision(db, id, status, options) {
  return db.collection("requests").findOneAndUpdate(
    { _id: new ObjectId(id), status: "pending" },
    { $set: { status, decidedAt: new Date() } },
    { ...options, returnDocument: "after" },
  );
}

// Returns the request, or the reason it couldn't be accepted.
export async function acceptRequest(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "decided" };
  const client = await getClient();
  const db = await getDb();

  const pending = await db.collection("requests").findOne({ _id: new ObjectId(id) });
  if (pending?.status !== "pending") return { problem: "decided" };
  if (pending.from < todayInNewZealand()) return { problem: "past" };

  // Both writes happen or neither does.
  const session = client.startSession();
  try {
    return await session.withTransaction(async () => {
      const request = await setDecision(db, id, "accepted", { session });
      if (!request) return { problem: "decided" };

      const { dressSlug, from, to } = request;
      await db.collection("bookedDays").insertMany(
        bookedDayIds(dressSlug, from, to).map((_id) => ({
          _id,
          dressSlug,
          day: _id.slice(dressSlug.length + 1),
          requestId: request._id,
        })),
        { session },
      );
      return { request };
    });
  } catch (error) {
    if (error.code === DUPLICATE_KEY) return { problem: "taken" };
    throw error;
  } finally {
    await session.endSession();
  }
}

export async function declineRequest(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "decided" };
  const request = await setDecision(await getDb(), id, "declined");
  return request ? { request } : { problem: "decided" };
}

// From its first day the customer may have the dress, so its days must stay taken.
export function canCancel({ status, from }) {
  return status === "accepted" && from > todayInNewZealand();
}

// Cancels an accepted request and frees its days. Returns the request, or the reason
// it couldn't be cancelled.
export async function cancelRequest(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "notAccepted" };
  const client = await getClient();
  const db = await getDb();
  const _id = new ObjectId(id);

  const accepted = await db.collection("requests").findOne({ _id });
  if (accepted?.status !== "accepted") return { problem: "notAccepted" };
  if (!canCancel(accepted)) return { problem: "started" };

  // Both writes happen or neither does.
  const session = client.startSession();
  try {
    return await session.withTransaction(async () => {
      // The customer hasn't been emailed about this decision yet.
      const request = await db.collection("requests").findOneAndUpdate(
        { _id, status: "accepted" },
        { $set: { status: "cancelled", cancelledAt: new Date(), decisionEmailSent: false } },
        { session, returnDocument: "after" },
      );
      if (!request) return { problem: "notAccepted" };

      await db.collection("bookedDays").deleteMany({ requestId: _id }, { session });
      return { request };
    });
  } finally {
    await session.endSession();
  }
}
