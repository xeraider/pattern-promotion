import "server-only";
import { MongoClient } from "mongodb";

const DATABASE_NAME = "pattern-promotion";

async function createIndexes(db) {
  // MongoDB deletes these documents once their `expiresAt` has passed. Photos in use have none.
  const expires = [{ expiresAt: 1 }, { expireAfterSeconds: 0 }];

  await Promise.all([
    db.collection("rateLimits").createIndex(...expires),
    db.collection("photos").createIndex(...expires),
    db.collection("dresses").createIndex({ sku: 1 }, { unique: true }),
    db.collection("copies").createIndex({ dressSlug: 1, size: 1, number: 1 }, { unique: true }),
    db.collection("bookedDays").createIndex({ copyId: 1, day: 1 }),
    db.collection("bookedDays").createIndex({ requestId: 1 }),
    db.collection("requests").createIndex({ status: 1 }),
  ]);
}

async function connect() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local.");

  const client = new MongoClient(process.env.MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
  });

  try {
    await client.connect();
    await createIndexes(client.db(DATABASE_NAME));
  } catch (error) {
    await client.close();
    throw error;
  }
  return client;
}

// Connects on first use, so the site builds without a database. The connection is kept on
// `globalThis` because the dev server reloads this file after each edit.
export function getClient() {
  globalThis.mongoClientPromise ??= connect().catch((error) => {
    globalThis.mongoClientPromise = undefined;
    throw error;
  });
  return globalThis.mongoClientPromise;
}

export async function getDb() {
  return (await getClient()).db(DATABASE_NAME);
}

// Throw this inside `runTransaction` to undo everything and return the reason.
export class Problem extends Error {}

// Either every write in `work` happens or none do. MongoDB may run `work` more than once, so
// it must only use the database, and pass `session` to every call.
export async function runTransaction(work) {
  const client = await getClient();
  const session = client.startSession();
  try {
    return await session.withTransaction(() => work(client.db(DATABASE_NAME), session));
  } catch (error) {
    if (error instanceof Problem) return { problem: error.message };
    throw error;
  } finally {
    await session.endSession();
  }
}
