import { allQuestions } from "@/data/questions";
import type { SurveyAnswers } from "@/types/survey";

export type ValidationResult =
  | { ok: true; answers: SurveyAnswers }
  | { ok: false; message: string; missingQuestionIds?: string[] };

const requiredQuestionIds = allQuestions
  .filter((question) => question.required)
  .map((question) => question.id);

const allowedValuesByQuestion = new Map(
  allQuestions.map((question) => [
    question.id,
    new Set(question.options.map((option) => option.value))
  ])
);

const questionsById = new Map(allQuestions.map((question) => [question.id, question]));

export function validateAnswers(input: unknown): ValidationResult {
  if (!input || typeof input !== "object") {
    return {
      ok: false,
      message: "Ответьте, пожалуйста, на все вопросы этого блока, чтобы продолжить."
    };
  }

  const answers = input as SurveyAnswers;
  const missingQuestionIds = requiredQuestionIds.filter((id) => {
    const question = questionsById.get(id);
    const value = answers[id];
    if (question?.inputType === "textarea") {
      return !value || !value.trim();
    }

    return !value;
  });

  if (missingQuestionIds.length > 0) {
    return {
      ok: false,
      message: "Ответьте, пожалуйста, на все вопросы этого блока, чтобы продолжить.",
      missingQuestionIds
    };
  }

  const hasInvalidValue = Object.entries(answers).some(([questionId, value]) => {
    const question = questionsById.get(questionId);
    if (!question || typeof value !== "string") {
      return true;
    }
    if (question.inputType === "textarea") {
      return value.trim().length > 2000;
    }

    const allowedValues = allowedValuesByQuestion.get(questionId);
    return !allowedValues || !allowedValues.has(value);
  });

  if (hasInvalidValue) {
    return {
      ok: false,
      message: "В ответах есть неизвестное значение. Обновите страницу и попробуйте еще раз."
    };
  }

  return { ok: true, answers };
}
