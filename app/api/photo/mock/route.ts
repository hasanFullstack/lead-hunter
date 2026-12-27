import { promises as fs } from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isMock } from "@/lib/places";

/** Local-development stand-in for Google photos (PLACES_MOCK=1 only). */
export async function GET(req: NextRequest) {
  if (!isMock()) return NextResponse.json({ error: "not found" }, { status: 404 });
  const f = req.nextUrl.searchParams.get("f") || "";
  if (!/^[a-z0-9_-]+\.(jpg|png)$/.test(f)) return NextResponse.json({ error: "bad request" }, { status: 400 });
  try {
    const buf = await fs.readFile(path.join(process.cwd(), "data", "places-mock", "photos", f));
    return new NextResponse(buf, { headers: { "Content-Type": f.endsWith(".png") ? "image/png" : "image/jpeg" } });
  } catch {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
}
