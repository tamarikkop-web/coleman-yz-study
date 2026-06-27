const blocks = [
  {
    title: "Коммуникация",
    description:
      "Как люди реагируют на сообщения, созвоны, скорость ответа и цифровой этикет."
  },
  {
    title: "Модели руководства",
    description:
      "Какие модели управления воспринимаются как поддерживающие, сильные или токсичные."
  },
  {
    title: "Карьерные ожидания",
    description:
      "Что важнее: понятная лестница, свобода маршрута, экспертиза или новые роли."
  },
  {
    title: "Рабочие правила",
    description:
      "Где проходят личные границы: контроль, офис, дресс-код, бюрократия."
  },
  {
    title: "AI и развитие",
    description:
      "Как респонденты воспринимают новые инструменты, обучение и профессиональное обновление."
  },
  {
    title: "Скрытые триггеры ухода",
    description:
      "Что заставляет думать о смене работы даже при нормальной зарплате."
  }
];

export default function ResearchBlocks() {
  return (
    <section className="section" id="research">
      <div className="sectionHeader">
        <p className="eyebrow">Что исследуем</p>
        <h2 className="researchTitle">
          <span>Не спор поколений,</span>
          <span>а проверка рабочих</span>
          <span>привычек</span>
        </h2>
      </div>
      <div className="topicGrid">
        {blocks.map((block, index) => (
          <article className="topicCard" key={block.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <h3>{block.title}</h3>
            <p>{block.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
