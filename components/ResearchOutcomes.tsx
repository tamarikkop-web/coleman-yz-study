const outcomeSteps = [
  {
    title: "Сбор ответов",
    text: "Анонимные ответы респондентов попадают в общую базу исследования."
  },
  {
    title: "Анализ различий",
    text: "Мы сравним ответы Y и Z и посмотрим, где различия действительно заметны, а где стереотипы не подтверждаются."
  },
  {
    title: "Публикация итогов",
    text: "Результаты исследования будут опубликованы на сайте Coleman Group и использованы в PR- и экспертных материалах."
  }
];

export default function ResearchOutcomes() {
  return (
    <section className="section researchOutcomes">
      <div className="sectionHeader">
        <p className="eyebrow">После сбора данных</p>
        <h2 className="outcomesTitle">
          <span>Что будет</span>
          <span>с результатами</span>
          <span>исследования</span>
        </h2>
        <p className="sectionLead outcomesLead">
          Мы собираем ответы в обобщённом виде, чтобы сравнить рабочие ожидания поколений
          Y и Z: коммуникацию, отношение к руководителям, карьерным маршрутам, гибкости,
          AI и триггерам ухода. После завершения сбора данных команда Coleman Group
          обработает результаты и подготовит итоговый материал, с которым можно будет
          ознакомиться на сайте{" "}
          <a href="https://www.coleman.ru/" target="_blank" rel="noopener noreferrer">
            <strong>Coleman Group</strong>
          </a>
          .
        </p>
      </div>
      <div className="outcomeGrid">
        {outcomeSteps.map((step, index) => (
          <article className="outcomeCard" key={step.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
