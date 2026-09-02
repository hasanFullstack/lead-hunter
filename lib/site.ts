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

/**
 * Best-effort reachability probe for an external business website.
 * thum.io returns an ordinary 200 response - its own "Connection Error" /
 * "not found" placeholder image, rendered at the exact width/crop we
 * asked for - when it can't reach a target, so a dead <img> onError never
 * fires and that placeholder would otherwise sit inside our phone frame
 * looking like a real screenshot. A short-timeout fetch from our own
 * server catches the common failure modes (DNS failure, connection
 * refused, TLS errors, 4xx/5xx) up front so /compare/[slug] can show our
 * own fallback card instead.
 */
export async function isUrlReachable(url: string): Promise<boolean> {
  if (!url) return false;

  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
    });
    // Release the connection without reading the (possibly large) body.
    await res.body?.cancel().catch(() => {});
    return res.ok;
  } catch {
    return false;
  }
}
