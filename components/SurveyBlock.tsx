"use client";

import type { SurveyAnswers, SurveyBlock as SurveyBlockType } from "@/types/survey";

type Props = {
  block: SurveyBlockType;
  answers: SurveyAnswers;
  onAnswer: (questionId: string, value: string) => void;
};

export default function SurveyBlock({ block, answers, onAnswer }: Props) {
  return (
    <div className="surveyBlock">
      <p className="eyebrow">{block.eyebrow}</p>
      <h3>{block.title}</h3>
      <p className="blockDescription">{block.description}</p>
      <div className="questionStack">
        {block.questions.map((question) => (
          <fieldset className="question" key={question.id}>
            <legend>{question.text}</legend>
            {question.hint ? <p className="questionHint">{question.hint}</p> : null}
            {question.inputType === "textarea" ? (
              <textarea
                className="textAnswer"
                value={answers[question.id] ?? ""}
                onChange={(event) => onAnswer(question.id, event.target.value)}
                maxLength={2000}
                rows={5}
                placeholder="Напишите коротко, как сказали бы HR-специалисту без презентаций на 80 слайдов."
              />
            ) : (
              <div className="optionGrid">
                {question.options.map((option) => (
                  <label
                    className={answers[question.id] === option.value ? "option active" : "option"}
                    key={option.id}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      value={option.value}
                      checked={answers[question.id] === option.value}
                      onChange={() => onAnswer(question.id, option.value)}
                    />
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            )}
          </fieldset>
        ))}
      </div>
    </div>
  );
}
