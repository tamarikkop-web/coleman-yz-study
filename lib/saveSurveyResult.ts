import type { ArchetypeResult, SurveyAnswers } from "@/types/survey";

type SaveSurveyResultInput = {
  answers: SurveyAnswers;
  result: ArchetypeResult;
  pagePath: string;
  utm: Record<string, string>;
};

type SaveSurveyResultResponse = {
  ok: boolean;
  responseId?: string;
  message?: string;
  details?: string;
  code?: string;
};

export async function saveSurveyResult({
  answers,
  result,
  pagePath,
  utm
}: SaveSurveyResultInput): Promise<SaveSurveyResultResponse | null> {
  try {
    const response = await fetch("/api/save-survey-result", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        answers,
        result,
        page_path: pagePath,
        utm
      })
    });

    const data = (await response.json().catch(() => null)) as SaveSurveyResultResponse | null;

    if (!response.ok || !data?.ok) {
      console.warn("Supabase survey result save failed", {
        message: data?.message ?? response.statusText,
        details: data?.details,
        code: data?.code
      });
      return data;
    }

    return data;
  } catch (error) {
    console.warn("Supabase survey result save failed", error);
    return null;
  }
}
