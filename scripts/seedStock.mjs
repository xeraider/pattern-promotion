// Copies the dresses in src/data/dresses.js into the database. It skips dresses that are
// already there and never deletes anything, so it's safe to run again. It doesn't add any
// copies: enter the ones you own in /admin/stock.
// Run: node --env-file=.env.local scripts/seedStock.mjs
import { MongoClient } from "mongodb";
import { dresses, dressImageUrl } from "../src/data/dresses.js";

// The same name as in src/lib/db.js.
const DATABASE_NAME = "pattern-promotion";

if (!process.env.MONGODB_URI) {
  console.error("Set MONGODB_URI in .env.local.");
  process.exit(1);
}

const client = new MongoClient(process.env.MONGODB_URI);
try {
  const result = await client
    .db(DATABASE_NAME)
    .collection("dresses")
    .bulkWrite(
      dresses.map(({ slug, name, colour, material, fit, stretch, measurements, photos }, index) => ({
        updateOne: {
          filter: { _id: slug },
          update: {
            $setOnInsert: {
              sku: `DRS-${String(index + 1).padStart(3, "0")}`,
              name,
              colour,
              material,
              fit,
              stretch,
              measurements,
              photos: photos.map((file) => dressImageUrl(slug, file)),
              dailyRate: null,
              isHidden: false,
              createdAt: new Date(),
            },
          },
          upsert: true,
        },
      })),
    );
  console.log(`Added ${result.upsertedCount}. Already there: ${result.matchedCount}.`);
} finally {
  await client.close();
}
