import React, { useEffect, useState } from 'react';
import TruthTable from './TruthTable';
import SchematicSvg from './SchematicSvg';

const OPTION_LETTERS = ['А', 'Б', 'В', 'Г', 'Д'];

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
  const isCorrectSelected = isAnswered && selected === current.shuffledCorrectIndex;
  const isLast = index === questions.length - 1;

  const correctCount = results.filter((r) => r.isCorrect).length;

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
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
  const correctAnswerText = current.shuffledOptions[current.shuffledCorrectIndex];

  return (
    <div className="quiz-page">
      <div className="quiz-top-wrap">
        <div className="quiz-top">
          <button
            type="button"
            className="icon-btn"
            onClick={onExit}
            aria-label="Выйти в меню"
            title="Выйти в меню"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <div className="quiz-progress">
            <div className="quiz-progress-meta">
              <span className="quiz-eyebrow">{title}</span>
              <span className="quiz-step">
                {index + 1} / {questions.length}
              </span>
            </div>
            <div
              className="bar bar--quiz"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <i style={{ width: `${progressPct}%` }} />
            </div>
          </div>

          <div className="quiz-score" title="Правильных ответов">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>{correctCount}</span>
          </div>
        </div>
      </div>

      <main className="quiz-main">
        <article className="quiz-card" key={current.id}>
          <div className="quiz-meta">
            <span className={`pill ${current.base === 2 ? 'pill--emerald' : ''}`}>
              База {current.base}
            </span>
            <span className="quiz-meta-tag">
              Вопрос #{current.num}{subtitle ? ` · ${subtitle}` : ''}
            </span>
          </div>

          <h2 className="quiz-question">{current.question}</h2>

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

          <div className="options" role="radiogroup" aria-label="Варианты ответа">
            {current.shuffledOptions.map((opt, idx) => {
              let cls = 'option';
              if (isAnswered) {
                if (idx === current.shuffledCorrectIndex) {
                  cls += ' is-correct';
                } else if (idx === selected) {
                  cls += ' is-wrong';
                } else {
                  cls += ' is-muted';
                }
              }

              return (
                <button
                  key={idx}
                  type="button"
                  className={cls}
                  onClick={() => handleSelect(idx)}
                  disabled={isAnswered}
                >
                  <span className="option-letter">{OPTION_LETTERS[idx] || idx + 1}</span>
                  <span className="option-text">{opt}</span>
                  {isAnswered && idx === current.shuffledCorrectIndex && (
                    <span className="option-state is-correct" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                  )}
                  {isAnswered && idx === selected && idx !== current.shuffledCorrectIndex && (
                    <span className="option-state is-wrong" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <line x1="15" y1="9" x2="9" y2="15" />
                        <line x1="9" y1="9" x2="15" y2="15" />
                      </svg>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className={`feedback ${isCorrectSelected ? 'is-good' : 'is-bad'}`} role="status">
              <div className="feedback-icon" aria-hidden="true">
                {isCorrectSelected ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                )}
              </div>
              <div className="feedback-content">
                <div className="feedback-title">
                  {isCorrectSelected ? 'Верно' : 'Неверно'}
                </div>
                {!isCorrectSelected && (
                  <p className="feedback-correct-line">
                    Правильный ответ: <strong>{correctAnswerText}</strong>
                  </p>
                )}
                {current.explanation && (
                  <p className="feedback-explain">
                    <span className="feedback-explain-label">Как это устроено: </span>
                    {current.explanation}
                  </p>
                )}
              </div>
            </div>
          )}
        </article>
      </main>

      <footer className="quiz-footer">
        <div className="quiz-footer-inner">
          {isAnswered ? (
            <button type="button" className="btn btn-primary btn-block" onClick={handleNext}>
              <span>{isLast ? 'Завершить и показать результат' : 'Следующий вопрос'}</span>
              <span aria-hidden="true">→</span>
            </button>
          ) : (
            <div className="quiz-hint">
              Выберите один вариант ответа · можно клавишами 1–5
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
