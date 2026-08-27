// Seeds the sample demo into MongoDB (data/demos/sample-plumbing-logan.json).
// If MONGODB_URI isn't set, the app already reads that file straight off
// disk in dev, so there's nothing to do.
import { readFile } from "fs/promises";
import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;

if (!uri) {
  console.log(
    "MONGODB_URI is not set — the app will read data/demos/sample-plumbing-logan.json directly. Nothing to seed."
  );
  process.exit(0);
}

const raw = await readFile(
  new URL("../data/demos/sample-plumbing-logan.json", import.meta.url),
  "utf-8"
);
const doc = JSON.parse(raw);

const client = new MongoClient(uri);
await client.connect();
const db = client.db("leadhunter");
await db
  .collection("demos")
  .updateOne({ slug: doc.slug }, { $set: doc }, { upsert: true });
await client.close();

console.log(`Seeded demo "${doc.slug}" into MongoDB.`);
