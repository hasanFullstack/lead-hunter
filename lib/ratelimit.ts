import "server-only";
import { headers } from "next/headers";
import { getDb } from "./mongodb";

/**
 * Per-IP limit on requests that can cost Google Places quota (demo page renders
 * and /api/photo). Counters live in the existing MongoDB ("rate_limits", one
 * document per IP + bucket + window, removed automatically by a TTL index), so
 * the limit holds across all Vercel instances. No extra service.
 *
 * Fails open (allows) if Mongo is unreachable - in that case getDemo() can't
 * find the demo either, so no Google call happens anyway.
 */

export const LIMITS = {
  page: { max: 30, windowS: 600 },   // 30 demo page views per IP per 10 minutes
  photo: { max: 120, windowS: 600 }, // 120 photo requests per IP per 10 minutes (~6 per view)
} as const;

let ttlReady = false;

export function clientIp(): string {
  const h = headers();
  const fwd = h.get("x-forwarded-for") || "";
  return (fwd.split(",")[0] || h.get("x-real-ip") || "unknown").trim().slice(0, 64);
}

/** true = allowed. */
export async function allow(bucket: keyof typeof LIMITS, ip = clientIp()): Promise<boolean> {
  const { max, windowS } = LIMITS[bucket];
  try {
    const db = await getDb();
    if (!db) return true; // local/mock mode
    const col = db.collection<{ _id: string; n: number; expires: Date }>("rate_limits");
    if (!ttlReady) {
      await col.createIndex({ expires: 1 }, { expireAfterSeconds: 0 });
      ttlReady = true;
    }
    const win = Math.floor(Date.now() / 1000 / windowS);
    const doc = await col.findOneAndUpdate(
      { _id: `${bucket}:${ip}:${win}` },
      { $inc: { n: 1 }, $setOnInsert: { expires: new Date((win + 2) * windowS * 1000) } },
      { upsert: true, returnDocument: "after" },
    );
    return (doc?.n ?? 0) <= max;
  } catch {
    return true;
  }
}
