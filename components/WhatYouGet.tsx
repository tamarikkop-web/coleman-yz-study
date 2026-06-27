import Image from "next/image";

const benefits = [
  {
    title: "Рабочий архетип",
    text: "Лёгкий персональный результат по мотивам ваших ответов."
  },
  {
    title: "Фраза, которой можно поделиться",
    text: "Короткая формулировка вашего рабочего стиля для соцсетей и мессенджеров."
  },
  {
    title: "Итоги исследования позже",
    text: "После обработки данных результаты будут опубликованы на сайте Coleman Group."
  }
];

export default function WhatYouGet() {
  return (
    <section className="section lightSection">
      <div className="sectionHeader">
        <p className="eyebrow">Что вы получите</p>
        <h2>Что вы получите после прохождения</h2>
        <p className="sectionLead">
          Сразу после опроса вы увидите свой рабочий архетип — лёгкую интерпретацию по
          мотивам ответов. А позже сможете сравнить личный результат с общей картиной
          исследования, когда Coleman Group опубликует итоги.
        </p>
      </div>
      <div className="benefitList">
        {benefits.map((benefit) => (
          <div className="benefitItem" key={benefit.title}>
            <span aria-hidden="true">+</span>
            <div>
              <h3>{benefit.title}</h3>
              <p>{benefit.text}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="archetypePreviewVisual">
        <Image
          src="/images/previews/colman_yz_study_archetype_preview_visual.png"
          alt="Превью карточек рабочих архетипов"
          width={1450}
          height={1088}
          sizes="(max-width: 920px) 100vw, 86vw"
        />
      </div>
    </section>
  );
}
