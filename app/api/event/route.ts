import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { pickUtm } from "@/lib/utm";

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

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  const payload = {
    event_name: eventName,
    response_id:
      typeof body.response_id === "string" && body.response_id.trim()
        ? body.response_id
        : null,
    archetype:
      typeof body.archetype === "string" && body.archetype.trim() ? body.archetype : null,
    result_slug:
      typeof body.result_slug === "string" && body.result_slug.trim() ? body.result_slug : null,
    page_path: typeof body.page_path === "string" ? body.page_path.slice(0, 500) : null,
    ...pickUtm((body as Record<string, unknown>).utm),
    meta:
      body.meta && typeof body.meta === "object"
        ? body.meta
        : { created_at: new Date().toISOString() }
  };

  const { error } = await supabase.from("survey_events").insert(payload);
  if (error) {
    return NextResponse.json({ ok: false }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
