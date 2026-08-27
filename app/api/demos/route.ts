import { NextRequest, NextResponse } from "next/server";
import { getDemo, upsertDemo } from "@/lib/demo";
import type { DemoDocument } from "@/lib/types";

function isAuthorized(req: NextRequest): boolean {
  const key = req.headers.get("x-api-key");
  const expected = process.env.DEMO_API_KEY;
  return Boolean(expected) && key === expected;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "Missing slug" }, { status: 400 });
  }

  const demo = await getDemo(slug);
  if (!demo) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(demo);
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Partial<DemoDocument>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (!body.slug || typeof body.slug !== "string") {
    return NextResponse.json(
      { error: "Missing or invalid 'slug'" },
      { status: 400 }
    );
  }

  if (!body.business?.name || typeof body.business.name !== "string") {
    return NextResponse.json(
      { error: "Missing or invalid 'business.name'" },
      { status: 400 }
    );
  }

  await upsertDemo(body as DemoDocument);

  return NextResponse.json({ ok: true, slug: body.slug });
}
