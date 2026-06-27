"use client";

import { useEffect, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { toPng } from "html-to-image";
import { archetypes } from "@/data/archetypes";
import type { ArchetypeId, ArchetypeResult } from "@/types/survey";
import BrandLogo from "@/components/BrandLogo";
import ResultCard from "@/components/ResultCard";
import ShareButton from "@/components/ShareButton";

type Props = {
  result: ArchetypeResult;
  responseId: string;
  preview?: boolean;
  onClose: () => void;
};

const modalCopy: Record<
  ArchetypeId,
  { title: string; insight: string; paragraphs: [string, string] }
> = {
  strategist: {
    title: "Стратег спокойного роста",
    insight: "Вам спокойнее двигаться, когда есть ясный маршрут и критерии результата.",
    paragraphs: [
      "Вы цените понятные правила, прозрачные ожидания и нормальную постановку задач.",
      "Изменения для вас рабочие, если вокруг них достаточно контекста и меньше хаоса."
    ]
  },
  navigator: {
    title: "Свободный навигатор",
    insight: "Ваш стиль сильнее раскрывается там, где есть свобода действий и ответственность.",
    paragraphs: [
      "Вам важны автономия, гибкость и возможность самому выбирать маршрут к результату.",
      "Ограничения работают, только если они помогают делу, а не имитируют контроль."
    ]
  },
  crisis_player: {
    title: "Антикризисный игрок",
    insight: "Вы быстро собираетесь, когда ситуация становится сложной и требует решений.",
    paragraphs: [
      "Вызов может вас не пугать, а включать: дедлайн, новые вводные, сложный проект.",
      "При этом даже сильному антикризисному стилю нужен контекст, а не вечный пожар."
    ]
  },
  human_system: {
    title: "Человек системы",
    insight: "Вы видите не только задачи, но и то, как рабочая среда влияет на людей.",
    paragraphs: [
      "Вам важны обратная связь, границы, признание вклада и человеческий тон процессов.",
      "Система для вас работает лучше, когда она помогает людям, а не стирает их."
    ]
  },
  explorer: {
    title: "Исследователь новых ролей",
    insight: "Вам важно пробовать новое и не застревать в одной роли слишком надолго.",
    paragraphs: [
      "Вы тянетесь к новым инструментам, задачам и профессиональным развилкам.",
      "Развитие для вас похоже не на лестницу, а на карту с несколькими маршрутами."
    ]
  }
};

export default function ResultModal({ result, responseId, preview = false, onClose }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [downloadError, setDownloadError] = useState("");
  const archetype = archetypes[result.primary_archetype];
  const copy = modalCopy[archetype.id];

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      onClose();
    }
  }

  async function sendEvent(eventName: "share_result" | "download_card") {
    await fetch("/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        event_name: eventName,
        response_id: responseId,
        archetype: archetype.id,
        result_slug: archetype.slug,
        page_path: window.location.pathname + window.location.search,
        utm: Object.fromEntries(new URLSearchParams(window.location.search)),
        meta: { source: "result_modal" }
      })
    }).catch(() => null);
  }

  async function downloadCard() {
    if (!cardRef.current) {
      return;
    }

    try {
      setDownloadError("");
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        width: 1080,
        height: 1080,
        canvasWidth: 1080,
        canvasHeight: 1080,
        style: {
          width: "1080px",
          height: "1080px"
        }
      });
      const link = document.createElement("a");
      link.download = `y-vs-z-${archetype.slug}.png`;
      link.href = dataUrl;
      link.click();
      await sendEvent("download_card");
    } catch {
      setDownloadError(
        "Не удалось скачать карточку. Попробуйте ещё раз или сделайте скриншот результата."
      );
    }
  }

  return (
    <div
      className="modalBackdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="result-title"
      onClick={handleBackdropClick}
    >
      <div className="resultModal resultModalGrid">
        <button className="modalClose" type="button" aria-label="Закрыть результат" onClick={onClose}>
          ×
        </button>
        <div className="resultIntro">
          <BrandLogo className="modalBrand" surface="dark" />
          <p className="eyebrow">Спасибо, вы завершили опрос</p>
          {preview ? (
            <p className="devPreviewNotice">
              Dev preview: результат показан локально, ответы не сохранены в Supabase.
            </p>
          ) : null}
          <h2 id="result-title">{copy.title}</h2>
          <blockquote>{copy.insight}</blockquote>
          <p>{copy.paragraphs[0]}</p>
          <p>{copy.paragraphs[1]}</p>
          <div className="nextResearchStep">
            <h3>Что дальше?</h3>
            <p>
              Результат будет учтён в обобщённой аналитике исследования. Полные выводы появятся
              на сайте Coleman Group после обработки данных.
            </p>
          </div>
          <div className="modalActions">
            <ShareButton archetype={archetype} responseId={responseId} onEvent={sendEvent} />
            <button className="secondaryButton" type="button" onClick={downloadCard}>
              Скачать карточку
            </button>
            <a className="textButton" href="https://coleman.ru/" target="_blank" rel="noreferrer">
              Перейти на сайт Coleman Group
            </a>
          </div>
          {downloadError ? <p className="errorText">{downloadError}</p> : null}
        </div>
        <div className="resultModalCardColumn">
          <div className="resultCardPreview">
            <ResultCard archetype={archetype} variant="preview" />
          </div>
        </div>
        <div className="resultCardExport" aria-hidden="true">
          <ResultCard archetype={archetype} cardRef={cardRef} variant="export" />
        </div>
      </div>
    </div>
  );
}
