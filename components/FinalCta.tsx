import Image from "next/image";

const archetypeBadges = [
  "Стратег",
  "Навигатор",
  "Антикризисный режим",
  "Человеческая система",
  "Исследователь"
];

export default function FinalCta() {
  return (
    <section className="finalCta">
      <div className="finalCtaCopy">
        <p className="eyebrow">Финальный шаг</p>
        <h2>Готовы проверить свой рабочий архетип?</h2>
        <p>
          Ответьте на несколько рабочих ситуаций и узнайте, какой стиль ближе вам:
          спокойный рост, свободный маршрут, антикризисный режим, человеческая система или
          исследование новых ролей.
        </p>
        <a className="primaryCta" href="#survey">
          Пройти опрос и узнать архетип
        </a>
      </div>
      <div className="finalCtaMedia">
        <div className="finalCtaBadges" aria-label="Архетипы исследования">
          {archetypeBadges.map((badge) => (
            <span key={badge}>{badge}</span>
          ))}
        </div>
        <div className="finalCtaVisual">
          <Image
            src="/images/cta/colman_yz_study_cta_visual.jpg"
            alt="Участники исследования смотрят рабочую аналитику"
            width={1450}
            height={1088}
            sizes="(max-width: 920px) 100vw, 500px"
          />
        </div>
      </div>
    </section>
  );
}
