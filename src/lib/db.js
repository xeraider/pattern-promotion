import "server-only";
import { MongoClient } from "mongodb";

const DATABASE_NAME = "pattern-promotion";

async function connect() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI in .env.local.");

  const client = new MongoClient(process.env.MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 8000,
  });

  try {
    await client.connect();
    // MongoDB deletes each rate limit counter once its `expiresAt` has passed.
    await client
      .db(DATABASE_NAME)
      .collection("rateLimits")
      .createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 });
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
