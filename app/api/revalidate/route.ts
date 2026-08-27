import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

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

  revalidatePath(`/${slug}`);

  return NextResponse.json({ ok: true, revalidated: slug });
}
