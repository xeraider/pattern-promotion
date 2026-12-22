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
  const collection = client.db(DATABASE_NAME).collection("dresses");

  // Only new dresses get a SKU, numbered on from the highest one, like suggestSku() in
  // src/lib/dresses.js. SKUs are unique, so they can't restart at DRS-001.
  const existing = await collection.find().project({ sku: 1, name: 1 }).toArray();
  let highest = Math.max(
    0,
    ...existing.filter(({ sku }) => /^DRS-\d+$/.test(sku)).map(({ sku }) => Number(sku.slice(4))),
  );

  // A dress is already there if its slug or its name is, so one added by hand in /admin/stock
  // under another slug isn't added twice. Names are compared ignoring case and extra spaces.
  const sameName = (name) => name?.trim().replace(/\s+/g, " ").toLowerCase();
  const existingSlugs = new Set(existing.map(({ _id }) => _id));
  const existingNames = new Set(existing.map(({ name }) => sameName(name)));
  const isExisting = ({ slug, name }) =>
    existingSlugs.has(slug) || existingNames.has(sameName(name));
  const newDresses = dresses.filter((dress) => !isExisting(dress));
  const skipped = dresses.filter(isExisting);

  if (newDresses.length > 0) {
    await collection.insertMany(
      newDresses.map(({ slug, name, colour, material, fit, stretch, measurements, photos }) => ({
        _id: slug,
        sku: `DRS-${String(++highest).padStart(3, "0")}`,
        name,
        colour,
        material,
        fit,
        stretch,
        measurements,
        photos: photos.map((file) => dressImageUrl(slug, file)),
        dailyRate: null,
        isHidden: false,
        copyNumbers: {},
        createdAt: new Date(),
      })),
    );
  }
  console.log(`Added ${newDresses.length}. Already there: ${skipped.length}.`);
  for (const { name } of skipped) console.log(`  Skipped: ${name}`);
} finally {
  await client.close();
}
