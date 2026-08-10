"use client";

import { useRef, useState } from "react";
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
  const [completedSurvey, setCompletedSurvey] = useState(false);
  const [finalResult, setFinalResult] = useState<SavedResult | null>(null);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [invalidQuestionId, setInvalidQuestionId] = useState<string | null>(null);
  const activeBlock = surveyBlocks[activeBlockIndex];

  function handleAnswer(questionId: string, value: string) {
    setAnswers((current) => ({ ...current, [questionId]: value }));
    if (value) {
      setError("");
      setInvalidQuestionId((current) => (current === questionId ? null : current));
    }
  }

  function goBack() {
    setError("");
    setInvalidQuestionId(null);
    setActiveBlockIndex((current) => Math.max(0, current - 1));
    scrollToSurveyTop();
  }

  function goNext() {
    if (!validateCurrentBlock()) {
      return;
    }
    setError("");
    setInvalidQuestionId(null);
    setActiveBlockIndex((current) => Math.min(surveyBlocks.length - 1, current + 1));
    scrollToSurveyTop();
  }

  function getFirstUnansweredQuestionId() {
    return activeBlock.questions.find((question) => question.required && !answers[question.id])?.id ?? null;
  }

  function validateCurrentBlock() {
    const firstUnansweredQuestionId = getFirstUnansweredQuestionId();

    if (!firstUnansweredQuestionId) {
      return true;
    }

    setError(incompleteMessage);
    setInvalidQuestionId(firstUnansweredQuestionId);
    scrollToQuestion(firstUnansweredQuestionId);
    return false;
  }

  function scrollToQuestion(questionId: string) {
    window.setTimeout(() => {
      const target = document.querySelector<HTMLElement>(`[data-question-id="${questionId}"]`);
      if (!target) {
        return;
      }

      const stickyHeaderOffset = 96;
      const top = target.getBoundingClientRect().top + window.scrollY - stickyHeaderOffset;
      window.scrollTo({ top, behavior: "smooth" });
      target.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
    }, 0);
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
    if (!validateCurrentBlock()) {
      return;
    }

    setIsSubmitting(true);
    setError("");
    setInvalidQuestionId(null);

    const result = calculateArchetype(answers);
    const localResponseId = `local-${Date.now()}`;
    const pagePath = window.location.pathname + window.location.search;
    const utm = Object.fromEntries(new URLSearchParams(window.location.search));

    setFinalResult({ responseId: localResponseId, result });
    setCompletedSurvey(true);
    setIsResultModalOpen(true);
    setIsSubmitting(false);
    scrollToSurveyTop();

    void saveSurveyResult({ answers, result, pagePath, utm }).then((data) => {
      if (!data?.responseId) {
        return;
      }

      setFinalResult((current) =>
        current?.responseId === localResponseId ? { ...current, responseId: data.responseId! } : current
      );
    });
  }

  const isLastBlock = activeBlockIndex === surveyBlocks.length - 1;

  if (completedSurvey && finalResult) {
    return (
      <section className="surveyShell" id="survey">
        <div className="completedSurvey" ref={surveyTopRef}>
          <p className="eyebrow">Анкета завершена</p>
          <h2>Спасибо за участие</h2>
          <p>
            Ваши ответы приняты и помогут сформировать общую картину исследования Coleman Group. Личный результат уже
            доступен — вы можете посмотреть, скачать или поделиться им.
          </p>
        </div>
        {isResultModalOpen ? (
          <ResultModal
            result={finalResult.result}
            responseId={finalResult.responseId}
            preview={finalResult.preview}
            onClose={() => setIsResultModalOpen(false)}
          />
        ) : null}
      </section>
    );
  }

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
        <SurveyBlock
          block={activeBlock}
          answers={answers}
          invalidQuestionId={invalidQuestionId}
          onAnswer={handleAnswer}
        />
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
      {isResultModalOpen && finalResult ? (
        <ResultModal
          result={finalResult.result}
          responseId={finalResult.responseId}
          preview={finalResult.preview}
          onClose={() => setIsResultModalOpen(false)}
        />
      ) : null}
    </section>
  );
}
