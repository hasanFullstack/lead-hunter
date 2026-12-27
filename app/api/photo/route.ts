import { NextRequest, NextResponse } from "next/server";
import { getDemo } from "@/lib/demo";
import { photoNames, photoUri } from "@/lib/places";
import { allow } from "@/lib/ratelimit";

/**
 * GET /api/photo?slug=<demo>&i=<0-5>&w=<400|800|1200>
 * Looks the photo up live (photo names may not be stored - Google terms) and
 * redirects the browser to Google's own short-lived image URL. Only photos of
 * places that have a demo here can be requested, and only the first few, so
 * this can't be used to pull arbitrary Places photos on our API key. Rate-limited per
 * IP (lib/ratelimit.ts) and each photo URL is cached 10 minutes (lib/places.ts).
 */
const WIDTHS = [400, 800, 1200];

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug") || "";
  const i = Number(req.nextUrl.searchParams.get("i") || "0");
  const wanted = Number(req.nextUrl.searchParams.get("w") || "800");
  const w = WIDTHS.includes(wanted) ? wanted : 800;
  if (!/^[a-z0-9-]{1,80}$/.test(slug) || !Number.isInteger(i) || i < 0 || i > 5) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }
  const demo = (await getDemo(slug)) as unknown as { place_id?: string; template?: string; max_photos?: number } | null;
  if (!demo?.place_id || demo.template !== "restaurant" || i >= (demo.max_photos ?? 6)) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  if (!(await allow("photo"))) {
    return NextResponse.json({ error: "too many requests" }, { status: 429, headers: { "Retry-After": "600" } });
  }
  const names = await photoNames(demo.place_id);
  if (!names[i]) console.warn(`[places] photo: Place Details returned ${names.length} photo(s) for ${slug}, asked for #${i}`);
  const uri = names[i] ? await photoUri(names[i], w) : null;
  if (!uri) return NextResponse.json({ error: "no photo" }, { status: 404 });
  const res = NextResponse.redirect(new URL(uri, req.url), 302);
  res.headers.set("Cache-Control", "private, max-age=600");
  return res;
}
