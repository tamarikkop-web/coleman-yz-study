import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const eventName = (body as Record<string, unknown>).event_name;
  if (eventName !== "share_result" && eventName !== "download_card") {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  // Event persistence is intentionally disabled until an Events sheet contract is defined.
  // A successful no-op keeps result actions independent from analytics availability.
  return NextResponse.json({ ok: true, persisted: false });
}
