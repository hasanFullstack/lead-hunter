import { headers } from "next/headers";

/**
 * Best-effort absolute base URL for this deployment, used to build a
 * thum.io screenshot URL of our own /[slug] page. Prefers DEMO_BASE_URL
 * (set to https://demo.netdevtech.io in prod - same var name pipeline.py
 * uses for screenshot.py) and falls back to the incoming request's host
 * so it also works untouched on Vercel preview deployments.
 */
export function getSiteBaseUrl(): string {
  const envBase = process.env.DEMO_BASE_URL;
  if (envBase) return envBase.replace(/\/$/, "");

  const h = headers();
  const host = h.get("host");
  if (!host) return "https://demo.netdevtech.io";

  const proto = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  return `${proto}://${host}`;
}
