import Image from "next/image";
import type { Archetype } from "@/types/survey";

export default function Hero({ sharedArchetype }: { sharedArchetype: Archetype | null }) {
  return (
    <section className="hero">
      <div className="heroCopy">
        {sharedArchetype ? (
          <div className="sharedResult">
            Кто-то поделился с вами архетипом “{sharedArchetype.title}”. Пройдите опрос и
            узнайте свой рабочий архетип.
          </div>
        ) : null}
        <p className="eyebrow">HR-исследование Coleman Group</p>
        <h1>
          <span>Поколения&nbsp;Y&nbsp;и&nbsp;Z</span>
          <span>на работе</span>
        </h1>
        <p className="heroLead">
          Проверяем, действительно ли поколения Y и Z по-разному воспринимают работу,
          коммуникацию, руководителей и карьеру — или HR-стереотипы пора обновить. После
          сбора и обработки данных мы опубликуем результаты исследования на сайте{" "}
          <a href="https://www.coleman.ru/" target="_blank" rel="noopener noreferrer">
            <strong>Coleman Group</strong>
          </a>
          .
        </p>
        <a className="primaryCta" href="#survey">
          Пройти опрос и узнать свой рабочий архетип
        </a>
        <p className="heroNote">
          Архетип — интерактивный бонус после прохождения. Основные выводы исследования
          будут опубликованы позже на сайте Coleman Group.
        </p>
      </div>
      <div className="heroVisual">
        <div className="heroImageFrame">
          <Image
            src="/images/hero/colman_yz_study_hero_visual.png"
            alt="Коллаж исследования Y vs Z на работе"
            fill
            priority
            sizes="(max-width: 920px) 100vw, 46vw"
            className="heroImage"
          />
        </div>
        <div className="signalCard signalCardOne">
          <span>Y</span>
          спокойный рост
        </div>
        <div className="signalCard signalCardTwo">
          <span>Z</span>
          гибкий маршрут
        </div>
      </div>
    </section>
  );
}
