import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { archetypes } from "@/data/archetypes";
import { allQuestions } from "@/data/questions";
import { calculateArchetype } from "@/lib/calculateArchetype";
import { pickUtm } from "@/lib/utm";
import { validateAnswers } from "@/lib/validation";

export const dynamic = "force-dynamic";

const questionsById = new Map(allQuestions.map((question) => [question.id, question]));

function getAnswerLabel(questionId: string, answers: Record<string, string>) {
  const question = questionsById.get(questionId);
  const value = answers[questionId];
  return question?.options.find((option) => option.value === value)?.label ?? value ?? null;
}

function getAnalyticsAnswer(field: "generation" | "position_level" | "work_format", answers: Record<string, string>) {
  const question = allQuestions.find((item) => item.analyticsField === field);
  return question ? getAnswerLabel(question.id, answers) : null;
}

function normalizeGeneration(label: string | null) {
  if (!label) {
    return null;
  }

  if (label.includes("поколение Y")) {
    return "Y";
  }

  if (label.includes("поколение Z")) {
    return "Z";
  }

  return label;
}

function getSupabaseClient() {
  const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    process.env.SUPABASE_SERVICE_KEY ??
    process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return null;
  }

  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false }
  });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ ok: false, message: "Invalid request body" }, { status: 400 });
  }

  const validation = validateAnswers((body as Record<string, unknown>).answers);
  if (!validation.ok) {
    return NextResponse.json({ ok: false, message: validation.message }, { status: 400 });
  }

  const answers = validation.answers;
  const result = calculateArchetype(answers);
  const archetype = archetypes[result.primary_archetype];
  const supabase = getSupabaseClient();

  if (!supabase) {
    console.warn(
      "Supabase survey result save skipped: missing Supabase URL or key"
    );
    return NextResponse.json({ ok: false, message: "Supabase is not configured" }, { status: 200 });
  }

  const generation = normalizeGeneration(getAnalyticsAnswer("generation", answers));
  const payload = {
    generation,
    position_level: getAnalyticsAnswer("position_level", answers),
    work_format: getAnalyticsAnswer("work_format", answers),
    completed_at: new Date().toISOString(),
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
      archetype_title: archetype.title,
      archetype_description: archetype.description,
      saved_at: new Date().toISOString()
    }
  };

  const { data, error } = await supabase.from("survey_responses").insert(payload).select("id").single();

  if (error) {
    console.warn("Supabase survey result save failed", error);
    const isRlsError = error.code === "42501";
    return NextResponse.json(
      {
        ok: false,
        message: isRlsError
          ? "Supabase insert blocked by RLS. Add SUPABASE_SERVICE_ROLE_KEY or an insert policy for anon."
          : "Supabase insert failed",
        details: error.message,
        code: error.code
      },
      { status: 200 }
    );
  }

  return NextResponse.json({ ok: true, responseId: data?.id ? String(data.id) : undefined });
}
