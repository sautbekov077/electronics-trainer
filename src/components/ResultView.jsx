import React from 'react';

export default function ResultView({
  session,
  results,
  onRetry,
  onRetryMistakes,
  onHome,
}) {
  const total = results.length;
  const correct = results.filter((r) => r.isCorrect).length;
  const wrong = total - correct;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const mistakes = results.filter((r) => !r.isCorrect);

  let gradeLabel = 'Нужно повторить материал';
  let gradeClass = 'is-low';
  if (percent >= 90) {
    gradeLabel = 'Отлично! Готов к экзамену';
    gradeClass = 'is-high';
  } else if (percent >= 75) {
    gradeLabel = 'Хороший результат';
    gradeClass = 'is-mid';
  } else if (percent >= 50) {
    gradeLabel = 'Удовлетворительно';
    gradeClass = 'is-warn';
  }

  const isMixed = session.mode === 'mixed';
  const base1Res = isMixed ? results.filter((r) => r.question.base === 1) : [];
  const base2Res = isMixed ? results.filter((r) => r.question.base === 2) : [];
  const base1Ok = base1Res.filter((r) => r.isCorrect).length;
  const base2Ok = base2Res.filter((r) => r.isCorrect).length;

  return (
    <div className="page result-page">
      <section className="result-card">
        <div className={`result-ring ${gradeClass}`}>
          <span className="result-percent">{percent}%</span>
          <span className="result-fraction">
            {correct} из {total}
          </span>
        </div>

        <h1 className="result-title">{gradeLabel}</h1>
        <p className="result-subtitle">{session.title}</p>

        <div className="result-stats">
          <div className="result-stat is-good">
            <strong>{correct}</strong>
            <span>Верно</span>
          </div>
          <div className="result-stat is-bad">
            <strong>{wrong}</strong>
            <span>Ошибок</span>
          </div>
        </div>

        {isMixed && (
          <div className="mixed-breakdown">
            <div className="breakdown-chip">
              <span className="pill">База 1</span>
              <strong>{base1Ok} / {base1Res.length}</strong>
            </div>
            <div className="breakdown-chip">
              <span className="pill pill--emerald">База 2</span>
              <strong>{base2Ok} / {base2Res.length}</strong>
            </div>
          </div>
        )}

        <div className="result-actions">
          {mistakes.length > 0 && (
            <button
              type="button"
              className="btn btn-primary btn-block"
              onClick={() => onRetryMistakes(mistakes.map((m) => m.question))}
            >
              Повторить ошибки ({mistakes.length})
            </button>
          )}
          <div className="result-actions-row">
            <button type="button" className="btn btn-ghost" onClick={onRetry}>
              Пройти снова
            </button>
            <button type="button" className="btn btn-ghost" onClick={onHome}>
              На главную
            </button>
          </div>
        </div>
      </section>

      {mistakes.length > 0 && (
        <section className="mistakes-wrap">
          <div className="section-head">
            <h2>Разбор ошибок</h2>
            <span className="section-head-count">{mistakes.length}</span>
          </div>

          <div className="mistakes-list">
            {mistakes.map((m, i) => (
              <details key={`${m.question.id}-${i}`} className="review" open>
                <summary className="review-summary">
                  <div className="review-top">
                    <span className={`pill ${m.question.base === 2 ? 'pill--emerald' : ''}`}>
                      База {m.question.base}
                    </span>
                    <span className="quiz-meta-tag">#{m.question.num}</span>
                  </div>
                  <p className="review-q">{m.question.question}</p>
                </summary>

                <div className="review-body">
                  <div className="review-ans is-wrong">
                    <span>Ваш ответ:</span> {m.question.shuffledOptions[m.selectedIndex]}
                  </div>
                  <div className="review-ans is-right">
                    <span>Правильно:</span> {m.question.shuffledOptions[m.correctIndex]}
                  </div>
                  {m.question.explanation && (
                    <div className="review-explain">
                      <strong>Как это устроено:</strong> {m.question.explanation}
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
