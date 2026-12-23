import "server-only";
import { ObjectId } from "mongodb";
import { cacheLife, cacheTag } from "next/cache";
import { SIZES } from "@/data/dressOptions";
import { DEFAULT_EXTRA_DAY_FEE } from "@/data/rentalSettings";
import { getDb, Problem, runTransaction } from "@/lib/db";
import { deletePhotos, keepPhotos } from "@/lib/photos";
import { deleteCopyDays } from "@/lib/requests";
import { requireAdmin } from "@/lib/session";
import { getBookingStatus } from "@/utils/bookingStatus";
import { todayInNewZealand } from "@/utils/dates";

const DUPLICATE_KEY = 11000;

// Accepted and not back yet: upcoming, on rent or overdue.
const ACTIVE_RENTAL = { status: "accepted", returnedAt: null };

function sortSizes(sizes) {
  return SIZES.filter((size) => sizes.includes(size));
}

// The SKU, size and number, such as "DRS-001-M-1".
export function copyCode(sku, { size, number }) {
  return `${sku}-${size}-${number}`;
}

// The dresses on the site, leaving out any with no copies. `sizes` are the ones we own. Never add
// stock numbers or anything private here, because this is sent to every visitor. Call
// updateTag("dresses") after changes.
export async function getPublicDresses() {
  "use cache";
  cacheTag("dresses");
  cacheLife("minutes");

  const db = await getDb();
  const [dresses, copies] = await Promise.all([
    db.collection("dresses").find({ isHidden: false }).sort({ sku: 1 }).toArray(),
    db.collection("copies").find({ isRetired: false }).toArray(),
  ]);

  return dresses
    .map((dress) => ({
      slug: dress._id,
      name: dress.name,
      sizes: sortSizes(
        copies.filter(({ dressSlug }) => dressSlug === dress._id).map(({ size }) => size),
      ),
      colour: dress.colour,
      material: dress.material,
      fit: dress.fit,
      stretch: dress.stretch,
      measurements: dress.measurements,
      photos: dress.photos,
      dailyRate: dress.dailyRate,
      extraDayFee: dress.extraDayFee ?? DEFAULT_EXTRA_DAY_FEE,
    }))
    .filter(({ sizes }) => sizes.length > 0);
}

// The name and prices of a dress customers can request in this size, or null.
export async function findRentableDress(slug, size) {
  const db = await getDb();
  const [dress, copy] = await Promise.all([
    db.collection("dresses").findOne({ _id: slug, isHidden: false }),
    db.collection("copies").findOne({ dressSlug: slug, size, isRetired: false }),
  ]);
  if (!dress || !copy) return null;
  return {
    slug,
    name: dress.name,
    dailyRate: dress.dailyRate ?? null,
    extraDayFee: dress.extraDayFee ?? DEFAULT_EXTRA_DAY_FEE,
  };
}

function getStockStatus(total, available) {
  if (total === 0) return "none";
  if (available === 0) return "unavailable";
  if (available === 1 && total > 1) return "low";
  return "available";
}

// One row for each dress and size. A dress with no copies still gets a row.
export async function listStock() {
  await requireAdmin();
  const db = await getDb();
  const [dresses, copies, out] = await Promise.all([
    db.collection("dresses").find().sort({ sku: 1 }).toArray(),
    db.collection("copies").find({ isRetired: false }).toArray(),
    db
      .collection("requests")
      .find({ ...ACTIVE_RENTAL, from: { $lte: todayInNewZealand() } })
      .project({ copyId: 1 })
      .toArray(),
  ]);
  const outIds = new Set(out.map(({ copyId }) => String(copyId)));

  return dresses.flatMap((dress) => {
    const owned = copies.filter(({ dressSlug }) => dressSlug === dress._id);
    const sizes = sortSizes(owned.map(({ size }) => size));

    return (sizes.length > 0 ? sizes : [null]).map((size) => {
      const units = owned.filter((copy) => copy.size === size);
      const onRent = units.filter(({ _id }) => outIds.has(String(_id))).length;
      const inCare = units.filter((copy) => copy.inCare && !outIds.has(String(copy._id))).length;
      const available = units.length - onRent - inCare;

      return {
        slug: dress._id,
        name: dress.name,
        sku: dress.sku,
        colour: dress.colour,
        isHidden: dress.isHidden,
        size,
        total: units.length,
        onRent,
        inCare,
        available,
        status: getStockStatus(units.length, available),
      };
    });
  });
}

// Everything the edit page needs, or null if there is no such dress.
export async function getDressForAdmin(slug) {
  await requireAdmin();
  const db = await getDb();
  const [dress, copies, rentals] = await Promise.all([
    db.collection("dresses").findOne({ _id: slug }),
    db.collection("copies").find({ dressSlug: slug, isRetired: false }).toArray(),
    db.collection("requests").find({ ...ACTIVE_RENTAL, dressSlug: slug }).toArray(),
  ]);
  if (!dress) return null;

  const today = todayInNewZealand();
  const { _id, createdAt, ...details } = dress;
  return {
    ...details,
    slug: _id,
    copies: copies
      .sort((a, b) => SIZES.indexOf(a.size) - SIZES.indexOf(b.size) || a.number - b.number)
      .map((copy) => {
        const statuses = rentals
          .filter(({ copyId }) => String(copyId) === String(copy._id))
          .map((rental) => getBookingStatus(rental, today));
        return {
          id: copy._id.toString(),
          code: copyCode(dress.sku, copy),
          size: copy.size,
          inCare: copy.inCare,
          isOnRent: statuses.includes("onRent"),
          isOverdue: statuses.includes("overdue"),
          upcoming: statuses.filter((status) => status === "accepted").length,
        };
      }),
  };
}

// For example "DRS-011" when the highest so far is "DRS-010".
export async function suggestSku() {
  await requireAdmin();
  const dresses = await (await getDb())
    .collection("dresses")
    .find({ sku: /^DRS-\d+$/ })
    .project({ sku: 1 })
    .toArray();
  const highest = Math.max(0, ...dresses.map(({ sku }) => Number(sku.slice(4))));
  return `DRS-${String(highest + 1).padStart(3, "0")}`;
}

function newCopies(dressSlug, size, firstNumber, quantity) {
  return Array.from({ length: quantity }, (_, index) => ({
    dressSlug,
    size,
    number: firstNumber + index,
    inCare: false,
    isRetired: false,
  }));
}

function duplicateProblem(error) {
  if (error.code !== DUPLICATE_KEY) throw error;
  return { problem: error.keyPattern?.sku ? "sku" : "name" };
}

// `quantities` is the number of copies of each size, such as { S: 1, M: 2 }.
export async function createDress(slug, details, quantities) {
  await requireAdmin();
  const copies = Object.entries(quantities).flatMap(([size, quantity]) =>
    newCopies(slug, size, 1, quantity),
  );
  try {
    return await runTransaction(async (db, session) => {
      await db
        .collection("dresses")
        // copyNumbers is the last number used for each size, so deleting a copy never frees it.
        .insertOne(
          { _id: slug, ...details, copyNumbers: quantities, createdAt: new Date() },
          { session },
        );
      if (copies.length > 0) {
        // Copied, because MongoDB adds an _id to each one and this can run again.
        await db.collection("copies").insertMany(copies.map((copy) => ({ ...copy })), { session });
      }
      if (!(await keepPhotos(db, details.photos, session))) throw new Problem("photos");
      return {};
    });
  } catch (error) {
    return duplicateProblem(error);
  }
}

export async function updateDress(slug, details) {
  await requireAdmin();
  try {
    return await runTransaction(async (db, session) => {
      const before = await db
        .collection("dresses")
        .findOneAndUpdate({ _id: slug }, { $set: details }, { session });
      if (!before) throw new Problem("missing");

      if (!(await keepPhotos(db, details.photos, session))) throw new Problem("photos");
      const removed = before.photos.filter((url) => !details.photos.includes(url));
      await deletePhotos(db, removed, session);
      return {};
    });
  } catch (error) {
    return duplicateProblem(error);
  }
}

export async function addCopies(slug, size, quantity) {
  await requireAdmin();
  return runTransaction(async (db, session) => {
    // Updating the dress makes two of these at once run one after the other.
    const dress = await db
      .collection("dresses")
      .findOneAndUpdate({ _id: slug }, { $set: { copiesAddedAt: new Date() } }, { session });
    if (!dress) throw new Problem("missing");

    // Deleted copies keep their number in copyNumbers, so a number is never used twice. Dresses
    // made before copyNumbers existed only have their copies to go by.
    const last = await db
      .collection("copies")
      .findOne({ dressSlug: slug, size }, { sort: { number: -1 }, session });
    const first = Math.max(dress.copyNumbers?.[size] ?? 0, last?.number ?? 0) + 1;
    await db
      .collection("copies")
      .insertMany(newCopies(slug, size, first, quantity), { session });
    await db
      .collection("dresses")
      .updateOne(
        { _id: slug },
        { $set: { [`copyNumbers.${size}`]: first + quantity - 1 } },
        { session },
      );
    return {};
  });
}

// A copy in care can't be given to new rentals. Rentals it already has don't change.
export async function setCopyInCare(id, inCare) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "missing" };
  const { matchedCount } = await (await getDb())
    .collection("copies")
    .updateOne({ _id: new ObjectId(id), isRetired: false }, { $set: { inCare } });
  return matchedCount === 1 ? {} : { problem: "missing" };
}

// Deletes a copy from the database for good, with its past blocked days. Old bookings keep
// the copy code saved on them when it was claimed.
export async function retireCopy(id) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return { problem: "missing" };
  const _id = new ObjectId(id);

  return runTransaction(async (db, session) => {
    // Accepting a rental also updates its copy, so the two can't happen at the same time.
    const { deletedCount } = await db
      .collection("copies")
      .deleteOne({ _id, isRetired: false }, { session });
    if (deletedCount === 0) throw new Problem("missing");

    const rental = await db
      .collection("requests")
      .findOne({ ...ACTIVE_RENTAL, copyId: _id }, { session });
    if (rental) throw new Problem("rented");

    await deleteCopyDays(db, session, _id);
    return {};
  });
}
