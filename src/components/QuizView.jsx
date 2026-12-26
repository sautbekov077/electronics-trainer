import React, { useEffect, useState } from 'react';
import TruthTable from './TruthTable';
import SchematicSvg from './SchematicSvg';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export default function QuizView({
  session,
  onAnswer,
  onComplete,
  onExit,
}) {
  const { title, subtitle, questions } = session;
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [results, setResults] = useState([]);

  const current = questions[index];
  const isAnswered = selected !== null;
  const isLast = index === questions.length - 1;

  const correctCount = results.filter((r) => r.isCorrect).length;
  const wrongCount = results.length - correctCount;

  const handleSelect = (optIdx) => {
    if (isAnswered) return;
    const isCorrect = optIdx === current.shuffledCorrectIndex;
    setSelected(optIdx);
    onAnswer(current.id, isCorrect);
    setResults((prev) => [
      ...prev,
      {
        question: current,
        selectedIndex: optIdx,
        correctIndex: current.shuffledCorrectIndex,
        isCorrect,
      },
    ]);
  };

  const handleNext = () => {
    if (!isAnswered) return;
    if (isLast) {
      onComplete(results);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (!isAnswered && e.key >= '1' && e.key <= '5') {
        const idx = Number(e.key) - 1;
        if (idx < current.shuffledOptions.length) {
          handleSelect(idx);
        }
      } else if (isAnswered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const progressPct = Math.round(((index + (isAnswered ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="quiz-shell">
      <header className="quiz-topbar">
        <button type="button" className="btn-ghost" onClick={onExit}>
          ← Меню
        </button>
        <div className="quiz-topbar-meta">
          <span className="quiz-counter">
            {index + 1} / {questions.length}
          </span>
          <div className="quiz-score-pills">
            <span className="pill pill--ok">✓ {correctCount}</span>
            <span className="pill pill--err">✗ {wrongCount}</span>
          </div>
        </div>
      </header>

      <div className="quiz-title-bar">
        <h2 className="quiz-title">{title}</h2>
        {subtitle && <p className="quiz-subtitle">{subtitle}</p>}
      </div>

      <div className="progress-track progress-track--thin" role="progressbar" aria-valuenow={progressPct} aria-valuemin={0} aria-valuemax={100}>
        <div className="progress-fill" style={{ width: `${progressPct}%` }} />
      </div>

      <article className="question-card" key={current.id}>
        <div className="question-badges">
          <span className={`base-tag base-tag--${current.base}`}>
            База {current.base}
          </span>
          <span className="qnum-tag">Вопрос #{current.num}</span>
        </div>

        <h3 className="question-text">{current.question}</h3>

        {current.table && (
          <TruthTable rows={current.table} header={current.tableHeader} />
        )}

        {current.image && (
          <div className="schematic-plate">
            <img
              src={current.image}
              alt="Схема логического элемента"
              className="schematic-img"
              loading="eager"
            />
          </div>
        )}

        {current.svg && <SchematicSvg type={current.svg} />}

        <div className="options-list" role="radiogroup" aria-label="Варианты ответа">
          {current.shuffledOptions.map((opt, idx) => {
            let stateClass = '';
            if (isAnswered) {
              if (idx === current.shuffledCorrectIndex) {
                stateClass = 'option-btn--correct';
              } else if (idx === selected) {
                stateClass = 'option-btn--wrong';
              } else {
                stateClass = 'option-btn--dim';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                className={`option-btn ${stateClass}`}
                onClick={() => handleSelect(idx)}
                disabled={isAnswered}
              >
                <span className="option-letter">{OPTION_LETTERS[idx] || idx + 1}</span>
                <span className="option-text">{opt}</span>
                {isAnswered && idx === current.shuffledCorrectIndex && (
                  <span className="option-mark option-mark--ok" aria-hidden="true">✓</span>
                )}
                {isAnswered && idx === selected && idx !== current.shuffledCorrectIndex && (
                  <span className="option-mark option-mark--err" aria-hidden="true">✗</span>
                )}
              </button>
            );
          })}
        </div>
      </article>

      <div className="quiz-footer">
        {isAnswered ? (
          <button type="button" className="btn-primary btn-full" onClick={handleNext}>
            {isLast ? 'Завершить и показать результат' : 'Следующий вопрос →'}
          </button>
        ) : (
          <div className="quiz-hint">Выберите правильный вариант ответа</div>
        )}
      </div>
    </div>
  );
}
