export default function ClosedSurvey() {
  return (
    <section className="surveyShell closedSurvey" id="survey">
      <p className="eyebrow">Исследование завершено</p>
      <h2>Сбор ответов завершён.</h2>
      <p>
        Спасибо всем, кто принял участие в исследовании. Сейчас мы обрабатываем данные и
        готовим итоговый материал. Результаты будут опубликованы на сайте Coleman Group.
      </p>
      <a className="primaryCta" href="https://coleman.ru/" target="_blank" rel="noreferrer">
        Перейти на сайт Coleman Group
      </a>
    </section>
  );
}
