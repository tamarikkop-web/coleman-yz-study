import type { RefObject } from "react";
import BrandLogo from "@/components/BrandLogo";
import type { Archetype, ArchetypeId } from "@/types/survey";

type Props = {
  archetype: Archetype;
  cardRef?: RefObject<HTMLDivElement>;
  variant?: "preview" | "export";
};

const archetypeTraits: Record<ArchetypeId, string[]> = {
  strategist: ["понятная карта", "спокойный рост", "прозрачные ожидания"],
  navigator: ["свобода маршрута", "автономия", "ответственность за результат"],
  crisis_player: ["сложные задачи", "быстрые решения", "контекст вместо хаоса"],
  human_system: ["человечные процессы", "обратная связь", "рабочие границы"],
  explorer: ["новые роли", "эксперименты", "профессиональное обновление"]
};

const cardDescriptions: Record<ArchetypeId, string> = {
  strategist: "Выбираете устойчивый рост, ясные ожидания и маршрут без лишнего хаоса.",
  navigator: "Цените автономию, гибкость и ответственность за результат без лишнего контроля.",
  crisis_player: "Быстро собираетесь в сложных ситуациях и умеете действовать при меняющихся вводных.",
  human_system: "Замечаете культуру, границы и то, как процессы влияют на людей.",
  explorer: "Ищете новые роли, инструменты и задачи, которые помогают профессионально обновляться."
};

const cardPhrases: Record<ArchetypeId, string> = {
  strategist: "Мне нужна понятная карта.",
  navigator: "Свобода работает вместе с ответственностью.",
  crisis_player: "Сложность собирает меня в фокус.",
  human_system: "Процессы важны, но люди важнее.",
  explorer: "Новые роли помогают мне расти."
};

const cardTitles: Record<ArchetypeId, string> = {
  strategist: "Стратег спокойного роста",
  navigator: "Свободный навигатор",
  crisis_player: "Антикризисный игрок",
  human_system: "Человек системы",
  explorer: "Исследователь новых ролей"
};

export default function ResultCard({ archetype, cardRef, variant = "preview" }: Props) {
  const traits = archetypeTraits[archetype.id];
  const description = cardDescriptions[archetype.id];
  const phrase = cardPhrases[archetype.id];
  const title = cardTitles[archetype.id];

  return (
    <div className={`resultCard resultCard_${variant}`} ref={cardRef}>
      <div className="resultCardHeader">
        <BrandLogo className="cardBrand" surface="dark" />
        <span>Y vs Z на работе</span>
      </div>
      <div className="resultCardBody">
        <p className="cardKicker">Мой рабочий архетип</p>
        <h3>{title}</h3>
        <blockquote>{phrase}</blockquote>
        <div className="cardDescription">{description}</div>
        <ul className="cardTraits" aria-label="Ключевые черты архетипа">
          {traits.map((trait) => (
            <li key={trait}>{trait}</li>
          ))}
        </ul>
      </div>
      <div className="resultCardFooter">
        <span>coleman.ru</span>
      </div>
    </div>
  );
}
