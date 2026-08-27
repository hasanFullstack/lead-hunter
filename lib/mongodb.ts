import { MongoClient, type Db } from "mongodb";

const DB_NAME = "leadhunter";

let clientPromise: Promise<MongoClient> | null = null;

/**
 * Lazily creates (and reuses, across hot reloads in dev) a single Mongo
 * client. Returns null when MONGODB_URI isn't configured so callers can
 * fall back to the filesystem.
 */
function getClientPromise(): Promise<MongoClient> | null {
  const uri = process.env.MONGODB_URI;
  if (!uri) return null;

  if (clientPromise) return clientPromise;

  // Reuse the client across hot-reloads in dev so we don't open a new
  // connection pool on every edit.
  const globalWithMongo = global as typeof globalThis & {
    _mongoClientPromise?: Promise<MongoClient>;
  };

  if (process.env.NODE_ENV === "development") {
    if (!globalWithMongo._mongoClientPromise) {
      const client = new MongoClient(uri);
      globalWithMongo._mongoClientPromise = client.connect();
    }
    clientPromise = globalWithMongo._mongoClientPromise;
  } else {
    const client = new MongoClient(uri);
    clientPromise = client.connect();
  }

  return clientPromise;
}

export async function getDb(): Promise<Db | null> {
  const promise = getClientPromise();
  if (!promise) return null;
  const client = await promise;
  return client.db(DB_NAME);
}

export function isMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI);
}
