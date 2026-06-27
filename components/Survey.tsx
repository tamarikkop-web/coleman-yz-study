"use client";

import { useMemo, useRef, useState } from "react";
import { surveyBlocks } from "@/data/questions";
import { calculateArchetype } from "@/lib/calculateArchetype";
import { saveSurveyResult } from "@/lib/saveSurveyResult";
import type { ArchetypeResult, SurveyAnswers } from "@/types/survey";
import ProgressBar from "@/components/ProgressBar";
import ResultModal from "@/components/ResultModal";
import SurveyBlock from "@/components/SurveyBlock";

const incompleteMessage =
  "Ответьте, пожалуйста, на все вопросы этого блока, чтобы продолжить.";

type SavedResult = {
  responseId: string;
  result: ArchetypeResult;
  preview?: boolean;
};

export default function Survey() {
  const surveyTopRef = useRef<HTMLDivElement>(null);
  const [activeBlockIndex, setActiveBlockIndex] = useState(0);
  const [answers, setAnswers] = useState<SurveyAnswers>({});
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [savedResult, setSavedResult] = useState<SavedResult | null>(null);
  const activeBlock = surveyBlocks[activeBlockIndex];

  const isCurrentBlockComplete = useMemo(
    () =>
      activeBlock.questions
        .filter((question) => question.required)
        .every((question) => Boolean(answers[question.id])),
    [activeBlock, answers]
  );

  function handleAnswer(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
    setError("");
  }

  function goBack() {
    setError("");
    setActiveBlockIndex((current) => Math.max(0, current - 1));
    scrollToSurveyTop();
  }

  function goNext() {
    if (!isCurrentBlockComplete) {
      setError(incompleteMessage);
      return;
    }
    setError("");
    setActiveBlockIndex((current) => Math.min(surveyBlocks.length - 1, current + 1));
    scrollToSurveyTop();
  }

  function scrollToSurveyTop() {
    window.setTimeout(() => {
      const target = surveyTopRef.current;
      if (!target) {
        return;
      }

      const stickyHeaderOffset = 96;
      const top = target.getBoundingClientRect().top + window.scrollY - stickyHeaderOffset;
      window.scrollTo({ top, behavior: "smooth" });
    }, 0);
  }

  async function submitSurvey() {
    if (!isCurrentBlockComplete) {
      setError(incompleteMessage);
      return;
    }

    setIsSubmitting(true);
    setError("");

    const result = calculateArchetype(answers);
    const localResponseId = `local-${Date.now()}`;
    const pagePath = window.location.pathname + window.location.search;
    const utm = Object.fromEntries(new URLSearchParams(window.location.search));

    setSavedResult({ responseId: localResponseId, result });
    setIsSubmitting(false);

    void saveSurveyResult({ answers, result, pagePath, utm }).then((data) => {
      if (!data?.responseId) {
        return;
      }

      setSavedResult((current) =>
        current?.responseId === localResponseId ? { ...current, responseId: data.responseId! } : current
      );
    });
  }

  const isLastBlock = activeBlockIndex === surveyBlocks.length - 1;

  return (
    <section className="surveyShell" id="survey">
      <div className="surveyHeader">
        <div>
          <p className="eyebrow">Анкета</p>
          <h2>Ответьте на несколько рабочих ситуаций</h2>
        </div>
        <p className="legalNote">
          Ответы используются в обобщённом виде для подготовки исследования. Мы не собираем
          ФИО, email и контактные данные.
        </p>
      </div>
      <div className="surveyResearchNote">
        Это исследование, а не просто квиз. Архетип помогает сделать прохождение живее, но
        ваши ответы важны для общей HR-аналитики. Итоги будут опубликованы после завершения
        сбора и обработки данных.
      </div>
      <ProgressBar current={activeBlockIndex + 1} total={surveyBlocks.length} />
      <div ref={surveyTopRef}>
        <SurveyBlock block={activeBlock} answers={answers} onAnswer={handleAnswer} />
      </div>
      <input
        aria-hidden="true"
        className="honeypot"
        tabIndex={-1}
        name="company_site"
        autoComplete="off"
      />
      {error ? <p className="errorText">{error}</p> : null}
      <div className="surveyControls">
        <button className="secondaryButton" type="button" onClick={goBack} disabled={activeBlockIndex === 0}>
          Назад
        </button>
        {isLastBlock ? (
          <button className="primaryButton" type="button" onClick={submitSurvey} disabled={isSubmitting}>
            {isSubmitting ? "Сохраняем ответы..." : "Завершить исследование"}
          </button>
        ) : (
          <button className="primaryButton" type="button" onClick={goNext}>
            Далее
          </button>
        )}
      </div>
      {savedResult ? (
        <ResultModal
          result={savedResult.result}
          responseId={savedResult.responseId}
          preview={savedResult.preview}
          onClose={() => setSavedResult(null)}
        />
      ) : null}
    </section>
  );
}
