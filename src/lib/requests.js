import "server-only";
import { ObjectId } from "mongodb";
import { GAP_DAYS } from "@/data/rentalSettings";
import { getDb, Problem, runTransaction } from "@/lib/db";
import { copyCode } from "@/lib/dresses";
import { requireAdmin } from "@/lib/session";
import { getBookingStatus } from "@/utils/bookingStatus";
import { addDays, listDays, todayInNewZealand } from "@/utils/dates";

const DUPLICATE_KEY = 11000;
const MAX_CLOSED_SHOWN = 500;

// Copies that can be given to a new rental.
function usableCopies(dressSlug, size) {
  return { dressSlug, size, inCare: false, isRetired: false };
}

// For each copy of this size, the days that can't be part of a new request. This includes the
// days just before a rental, because the new rental's own gap days would run into it.
export async function getUnavailableDays(slug, size) {
  const db = await getDb();
  const copies = await db.collection("copies").find(usableCopies(slug, size)).toArray();
  const booked = await db
    .collection("bookedDays")
    .find({ copyId: { $in: copies.map(({ _id }) => _id) }, day: { $gte: todayInNewZealand() } })
    .toArray();

  return copies.map((copy) => {
    const days = booked
      .filter(({ copyId }) => copyId.equals(copy._id))
      .flatMap(({ day }) => listDays(addDays(day, -GAP_DAYS), day));
    return [...new Set(days)].sort();
  });
}

// Whether one copy is free for the whole rental.
export async function areDatesFree(slug, size, from, to) {
  const copies = await getUnavailableDays(slug, size);
  return copies.some((days) => !days.some((day) => day >= from && day <= to));
}

// Booking numbers count up from BK-1001. A number is skipped if saving then fails.
async function nextReference(db) {
  const { value } = await db
    .collection("counters")
    .findOneAndUpdate(
      { _id: "requests" },
      { $inc: { value: 1 } },
      { upsert: true, returnDocument: "after" },
    );
  return `BK-${1000 + value}`;
}

export async function createRequest(details) {
  const db = await getDb();
  const { insertedId } = await db.collection("requests").insertOne({
    ...details,
    reference: await nextReference(db),
    status: "pending",
    copyId: null,
    createdAt: new Date(),
    decidedAt: null,
    returnedAt: null,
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

// Gives a rental the first copy that is free for all its days, and blocks those days. A copy
// and a day make a unique id, and MongoDB refuses a second document with the same id. That is
// what stops two rentals of the same copy overlapping.
async function claimCopy(db, session, { requestId, dressSlug, size, from, to }) {
  const days = listDays(from, addDays(to, GAP_DAYS));
  const copies = await db
    .collection("copies")
    .find(usableCopies(dressSlug, size), { session })
    .sort({ number: 1 })
    .toArray();
  const taken = await db
    .collection("bookedDays")
    .find({ copyId: { $in: copies.map(({ _id }) => _id) }, day: { $in: days } }, { session })
    .toArray();

  const copy = copies.find(({ _id }) => !taken.some(({ copyId }) => copyId.equals(_id)));
  if (!copy) throw new Problem("taken");

  // Without this, the copy could be put in care or retired at the same moment.
  await db
    .collection("copies")
    .updateOne({ _id: copy._id }, { $set: { claimedAt: new Date() } }, { session });
  await db.collection("bookedDays").insertMany(
    days.map((day) => ({ _id: `${copy._id}:${day}`, copyId: copy._id, dressSlug, size, day, requestId })),
    { session },
  );

  // Saved on the request, so the booking still shows it after the copy is deleted.
  const dress = await db
    .collection("dresses")
    .findOne({ _id: dressSlug }, { projection: { sku: 1 }, session });
  return { copyId: copy._id, copyCode: dress ? copyCode(dress.sku, copy) : null };
}

// Removes a copy's blocked days when the copy is deleted. Call it inside that transaction.
export async function deleteCopyDays(db, session, copyId) {
  await db.collection("bookedDays").deleteMany({ copyId }, { session });
}

async function runClaim(work) {
  try {
    return await runTransaction(work);
  } catch (error) {
    if (error.code === DUPLICATE_KEY) return { problem: "taken" };
    throw error;
  }
}

// Returns the request, or the reason it couldn't be accepted.
export async function acceptRequest(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "decided" };
  const _id = new ObjectId(id);

  return runClaim(async (db, session) => {
    const requests = db.collection("requests");
    const pending = await requests.findOne({ _id, status: "pending" }, { session });
    if (!pending) throw new Problem("decided");
    if (pending.from < todayInNewZealand()) throw new Problem("past");

    const { copyId, copyCode } = await claimCopy(db, session, { ...pending, requestId: _id });
    // The filter includes "pending", so a request can only be decided once.
    const request = await requests.findOneAndUpdate(
      { _id, status: "pending" },
      { $set: { status: "accepted", copyId, copyCode, decidedAt: new Date() } },
      { session, returnDocument: "after" },
    );
    if (!request) throw new Problem("decided");
    return { request };
  });
}

// For a booking you enter yourself. It is accepted straight away, or not saved at all.
export async function createAcceptedBooking(details) {
  await requireAdmin();
  const reference = await nextReference(await getDb());
  const _id = new ObjectId();

  return runClaim(async (db, session) => {
    const { copyId, copyCode } = await claimCopy(db, session, { ...details, requestId: _id });
    const now = new Date();
    const request = {
      _id,
      ...details,
      reference,
      status: "accepted",
      copyId,
      copyCode,
      createdAt: now,
      decidedAt: now,
      returnedAt: null,
      receivedEmailSent: false,
      decisionEmailSent: false,
    };
    await db.collection("requests").insertOne(request, { session });
    return { request };
  });
}

export async function declineRequest(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "decided" };
  const request = await (await getDb()).collection("requests").findOneAndUpdate(
    { _id: new ObjectId(id), status: "pending" },
    { $set: { status: "declined", decidedAt: new Date() } },
    { returnDocument: "after" },
  );
  return request ? { request } : { problem: "decided" };
}

// From its first day the customer may have the dress, so its days must stay taken.
function canCancel({ status, from }) {
  return status === "accepted" && from > todayInNewZealand();
}

// Cancels an accepted request and frees its days. Returns the request, or the reason
// it couldn't be cancelled.
export async function cancelRequest(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "notAccepted" };
  const _id = new ObjectId(id);

  return runTransaction(async (db, session) => {
    const requests = db.collection("requests");
    const accepted = await requests.findOne({ _id, status: "accepted" }, { session });
    if (!accepted) throw new Problem("notAccepted");
    if (!canCancel(accepted)) throw new Problem("started");

    // The customer hasn't been emailed about this decision yet.
    const request = await requests.findOneAndUpdate(
      { _id, status: "accepted" },
      { $set: { status: "cancelled", cancelledAt: new Date(), decisionEmailSent: false } },
      { session, returnDocument: "after" },
    );
    if (!request) throw new Problem("notAccepted");

    await db.collection("bookedDays").deleteMany({ requestId: _id }, { session });
    return { request };
  });
}

// The dress is back. Its days stay taken, which keeps the gap days for cleaning.
export async function markReturned(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "notOut" };
  const request = await (await getDb()).collection("requests").findOneAndUpdate(
    {
      _id: new ObjectId(id),
      status: "accepted",
      returnedAt: null,
      from: { $lte: todayInNewZealand() },
    },
    { $set: { returnedAt: new Date() } },
    { returnDocument: "after" },
  );
  return request ? { request } : { problem: "notOut" };
}

// Every request that still needs something, then the newest finished ones.
export async function listRequests() {
  await requireAdmin();
  const db = await getDb();
  const requests = db.collection("requests");
  const isOpen = [{ status: "pending" }, { status: "accepted", returnedAt: null }];

  const [pending, active, closed, dresses] = await Promise.all([
    requests.find(isOpen[0]).sort({ from: 1, createdAt: 1 }).toArray(),
    requests.find(isOpen[1]).sort({ from: 1 }).toArray(),
    requests.find({ $nor: isOpen }).sort({ createdAt: -1 }).limit(MAX_CLOSED_SHOWN).toArray(),
    db.collection("dresses").find().project({ sku: 1 }).toArray(),
  ]);

  const today = todayInNewZealand();
  const skus = new Map(dresses.map(({ _id, sku }) => [_id, sku]));
  const bookings = [...pending, ...active, ...closed].map((request) => ({
    id: request._id.toString(),
    reference: request.reference ?? "",
    name: request.name,
    email: request.email,
    dressName: request.dressName,
    size: request.size ?? "",
    sku: skus.get(request.dressSlug) ?? "",
    from: request.from,
    to: request.to,
    status: getBookingStatus(request, today),
  }));
  return { bookings, today };
}

// One request with all its details, or null.
export async function getRequest(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const request = await db.collection("requests").findOne({ _id: new ObjectId(id) });
  if (!request) return null;

  // Requests accepted before copy codes were saved on them look the copy up instead.
  const [dress, copy] = request.copyCode
    ? []
    : await Promise.all([
        db.collection("dresses").findOne({ _id: request.dressSlug }),
        request.copyId ? db.collection("copies").findOne({ _id: request.copyId }) : null,
      ]);
  return {
    id,
    reference: request.reference ?? "",
    name: request.name,
    email: request.email,
    phone: request.phone,
    // Null for requests made before customers could choose pickup.
    deliveryMethod: request.deliveryMethod ?? null,
    address: request.address,
    message: request.message,
    dressName: request.dressName,
    size: request.size ?? "",
    from: request.from,
    to: request.to,
    // Null for bookings entered in admin and older requests.
    functionFrom: request.functionFrom ?? null,
    functionTo: request.functionTo ?? null,
    totalPrice: request.totalPrice ?? null,
    createdAt: request.createdAt,
    returnedAt: request.returnedAt ?? null,
    status: getBookingStatus(request, todayInNewZealand()),
    copyCode: request.copyCode ?? (dress && copy ? copyCode(dress.sku, copy) : null),
    canCancel: canCancel(request),
    isEmailSent:
      request.status === "pending" ? request.receivedEmailSent : request.decisionEmailSent,
  };
}
