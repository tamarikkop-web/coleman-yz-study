import { NextResponse } from "next/server";
import { allQuestions } from "@/data/questions";
import { calculateArchetype } from "@/lib/calculateArchetype";
import { getClientIp, isRateLimited } from "@/lib/rateLimit";
import { getSupabaseServerClient } from "@/lib/supabaseServer";
import { pickUtm } from "@/lib/utm";
import { validateAnswers } from "@/lib/validation";

export const dynamic = "force-dynamic";

const submitError =
  "Не удалось сохранить ответы. Это временная техническая ошибка. Попробуйте отправить анкету еще раз через несколько секунд.";
const rateLimitError =
  "Слишком много попыток отправки за короткое время. Попробуйте, пожалуйста, чуть позже.";

const localPreviewEnabled =
  process.env.NODE_ENV !== "production" &&
  process.env.NEXT_PUBLIC_ENABLE_LOCAL_PREVIEW === "true";

export async function POST(request: Request) {
  const ip = getClientIp(request.headers);
  if (isRateLimited(`submit:${ip}`)) {
    return NextResponse.json({ message: rateLimitError }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: submitError }, { status: 400 });
  }

  if (typeof body.company_site === "string" && body.company_site.trim()) {
    return NextResponse.json({ message: submitError }, { status: 400 });
  }

  const validation = validateAnswers((body as Record<string, unknown>).answers);
  if (!validation.ok) {
    return NextResponse.json(validation, { status: 400 });
  }

  const answers = validation.answers;
  const result = calculateArchetype(answers);
  const byAnalyticsField = Object.fromEntries(
    allQuestions
      .filter((question) => question.analyticsField)
      .map((question) => [question.analyticsField, answers[question.id] ?? null])
  );
  const payload = {
    generation: byAnalyticsField.generation ?? null,
    position_level: byAnalyticsField.position_level ?? null,
    work_format: byAnalyticsField.work_format ?? null,
    answers,
    scores: result.scores,
    primary_archetype: result.primary_archetype,
    secondary_archetype: result.secondary_archetype,
    is_hybrid: result.is_hybrid,
    result_slug: result.result_slug,
    ...pickUtm((body as Record<string, unknown>).utm),
    page_path: typeof body.page_path === "string" ? body.page_path.slice(0, 500) : null,
    user_agent: request.headers.get("user-agent"),
    meta: {
      submitted_at: new Date().toISOString(),
      final_questionnaire: true
    }
  };

  const supabase = getSupabaseServerClient();
  if (!supabase) {
    if (localPreviewEnabled) {
      return NextResponse.json({
        responseId: `local-preview-${Date.now()}`,
        result,
        preview: true
      });
    }

    return NextResponse.json({ message: submitError }, { status: 500 });
  }

  const { data, error } = await supabase
    .from("survey_responses")
    .insert(payload)
    .select("id")
    .single();

  if (error || !data) {
    if (localPreviewEnabled) {
      return NextResponse.json({
        responseId: `local-preview-${Date.now()}`,
        result,
        preview: true
      });
    }

    return NextResponse.json({ message: submitError }, { status: 500 });
  }

  return NextResponse.json({
    responseId: String(data.id),
    result
  });
}
