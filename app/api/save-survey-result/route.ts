import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { allQuestions } from "@/data/questions";
import { calculateArchetype } from "@/lib/calculateArchetype";
import { pickUtm } from "@/lib/utm";
import { validateAnswers } from "@/lib/validation";

export const dynamic = "force-dynamic";

const questionsById = new Map(allQuestions.map((question) => [question.id, question]));
const googleSheetsHeaders = [
  "submitted_at",
  "response_id",
  "generation",
  "position_level",
  "work_format",
  "primary_archetype",
  "secondary_archetype",
  "is_hybrid",
  "q1",
  "q2",
  "q3",
  "q4",
  "q5",
  "q6",
  "q7",
  "q8",
  "q9",
  "q10",
  "q11",
  "q12",
  "q13",
  "q14",
  "q15",
  "q16",
  "q17",
  "q18",
  "q19",
  "q20",
  "q21",
  "q22",
  "q23",
  "q24",
  "q25",
  "q26",
  "q27",
  "q28",
  "answers_json",
  "scores_json",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term"
] as const;

type GoogleSheetsHeader = (typeof googleSheetsHeaders)[number];
type GoogleSheetsRow = Record<GoogleSheetsHeader, string | boolean>;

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
  const googleAppsScriptUrl = process.env.GOOGLE_APPS_SCRIPT_URL;
  const googleAppsScriptSecret = process.env.GOOGLE_APPS_SCRIPT_SECRET;

  if (!googleAppsScriptUrl || !googleAppsScriptSecret) {
    console.warn("Survey result save skipped: Google Apps Script is not configured");
    return NextResponse.json({ ok: false, message: "Survey storage is not configured" }, { status: 200 });
  }

  const submittedAt = new Date().toISOString();
  const responseId = randomUUID();
  const generation = normalizeGeneration(getAnalyticsAnswer("generation", answers));
  const utm = pickUtm((body as Record<string, unknown>).utm);
  const row = {
    submitted_at: submittedAt,
    response_id: responseId,
    generation: generation ?? "",
    position_level: getAnalyticsAnswer("position_level", answers) ?? "",
    work_format: getAnalyticsAnswer("work_format", answers) ?? "",
    primary_archetype: result.primary_archetype,
    secondary_archetype: result.secondary_archetype ?? "",
    is_hybrid: result.is_hybrid,
    q1: answers.q1,
    q2: answers.q2,
    q3: answers.q3,
    q4: answers.q4,
    q5: answers.q5,
    q6: answers.q6,
    q7: answers.q7,
    q8: answers.q8,
    q9: answers.q9,
    q10: answers.q10,
    q11: answers.q11,
    q12: answers.q12,
    q13: answers.q13,
    q14: answers.q14,
    q15: answers.q15,
    q16: answers.q16,
    q17: answers.q17,
    q18: answers.q18,
    q19: answers.q19,
    q20: answers.q20,
    q21: answers.q21,
    q22: answers.q22,
    q23: answers.q23,
    q24: answers.q24,
    q25: answers.q25,
    q26: answers.q26,
    q27: answers.q27,
    q28: answers.q28,
    answers_json: JSON.stringify(answers),
    scores_json: JSON.stringify(result.scores),
    utm_source: utm.utm_source ?? "",
    utm_medium: utm.utm_medium ?? "",
    utm_campaign: utm.utm_campaign ?? "",
    utm_content: utm.utm_content ?? "",
    utm_term: utm.utm_term ?? ""
  } satisfies GoogleSheetsRow;

  try {
    const response = await fetch(googleAppsScriptUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: googleAppsScriptSecret,
        ...row
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000)
    });
    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; responseId?: string; message?: string }
      | null;

    if (!response.ok || !data?.ok) {
      console.warn("Survey result save failed", {
        status: response.status,
        message: data?.message ?? response.statusText
      });
      return NextResponse.json(
        { ok: false, message: "Survey result save failed" },
        { status: 200 }
      );
    }

    return NextResponse.json({ ok: true, responseId });
  } catch (error) {
    console.warn("Survey result save failed", error);
    return NextResponse.json(
      { ok: false, message: "Survey result save failed" },
      { status: 200 }
    );
  }
}
