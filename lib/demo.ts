import { promises as fs } from "fs";
import path from "path";
import { getDb, isMongoConfigured } from "./mongodb";
import type { DemoDocument } from "./types";

const COLLECTION = "demos";
const DATA_DIR = path.join(process.cwd(), "data", "demos");

function stripMongoId<T>(doc: T): T {
  // MongoDB documents carry an _id field that doesn't belong in our
  // typed shape / isn't JSON-serialisable as-is; drop it.
  const { _id, ...rest } = doc as unknown as { _id?: unknown } & T;
  return rest as T;
}

/** Fetch a single demo by slug from Mongo, or data/demos/<slug>.json in dev. */
export async function getDemo(slug: string): Promise<DemoDocument | null> {
  if (isMongoConfigured()) {
    const db = await getDb();
    if (!db) return null;
    const doc = await db.collection(COLLECTION).findOne({ slug });
    if (!doc) return null;
    return stripMongoId(doc) as unknown as DemoDocument;
  }

  try {
    const filePath = path.join(DATA_DIR, `${slug}.json`);
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as DemoDocument;
  } catch {
    return null;
  }
}

/** Upsert a demo document, keyed on slug. */
export async function upsertDemo(doc: DemoDocument): Promise<void> {
  if (isMongoConfigured()) {
    const db = await getDb();
    if (!db) throw new Error("MongoDB is not configured");
    await db
      .collection(COLLECTION)
      .updateOne({ slug: doc.slug }, { $set: doc }, { upsert: true });
    return;
  }

  await fs.mkdir(DATA_DIR, { recursive: true });
  const filePath = path.join(DATA_DIR, `${doc.slug}.json`);
  await fs.writeFile(filePath, JSON.stringify(doc, null, 2), "utf-8");
}
