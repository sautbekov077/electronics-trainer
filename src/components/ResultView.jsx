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

  let gradeLabel = 'Нужно повторить';
  let gradeClass = 'grade--low';
  if (percent >= 90) {
    gradeLabel = 'Отлично! Готов к экзамену';
    gradeClass = 'grade--high';
  } else if (percent >= 75) {
    gradeLabel = 'Хороший результат';
    gradeClass = 'grade--mid';
  } else if (percent >= 50) {
    gradeLabel = 'Удовлетворительно';
    gradeClass = 'grade--warn';
  }

  const isMixed = session.mode === 'mixed';
  const base1Res = isMixed ? results.filter((r) => r.question.base === 1) : [];
  const base2Res = isMixed ? results.filter((r) => r.question.base === 2) : [];
  const base1Ok = base1Res.filter((r) => r.isCorrect).length;
  const base2Ok = base2Res.filter((r) => r.isCorrect).length;

  return (
    <div className="result-shell">
      <div className="result-hero">
        <div className={`result-ring ${gradeClass}`}>
          <span className="result-percent">{percent}%</span>
          <span className="result-fraction">
            {correct} из {total}
          </span>
        </div>
        <h2 className="result-title">{gradeLabel}</h2>
        <p className="result-subtitle">{session.title}</p>

        <div className="result-stats-row">
          <div className="stat-box stat-box--ok">
            <span className="stat-box-val">{correct}</span>
            <span className="stat-box-lbl">Верно</span>
          </div>
          <div className="stat-box stat-box--err">
            <span className="stat-box-val">{wrong}</span>
            <span className="stat-box-lbl">Ошибок</span>
          </div>
        </div>

        {isMixed && (
          <div className="mixed-breakdown">
            <div className="breakdown-item">
              <span className="base-tag base-tag--1">База 1</span>
              <span className="breakdown-score">
                {base1Ok} / {base1Res.length}
              </span>
            </div>
            <div className="breakdown-item">
              <span className="base-tag base-tag--2">База 2</span>
              <span className="breakdown-score">
                {base2Ok} / {base2Res.length}
              </span>
            </div>
          </div>
        )}

        <div className="result-actions">
          {mistakes.length > 0 && (
            <button
              type="button"
              className="btn-primary btn-full"
              onClick={() => onRetryMistakes(mistakes.map((m) => m.question))}
            >
              Повторить ошибки ({mistakes.length})
            </button>
          )}
          <div className="result-actions-row">
            <button type="button" className="btn-secondary" onClick={onRetry}>
              Пройти снова
            </button>
            <button type="button" className="btn-ghost-box" onClick={onHome}>
              На главную
            </button>
          </div>
        </div>
      </div>

      {mistakes.length > 0 && (
        <section className="mistakes-section">
          <h3 className="mistakes-heading">Разбор ошибок ({mistakes.length})</h3>
          <div className="mistakes-list">
            {mistakes.map((m, i) => (
              <div key={`${m.question.id}-${i}`} className="mistake-card">
                <div className="mistake-meta">
                  <span className={`base-tag base-tag--${m.question.base}`}>
                    База {m.question.base}
                  </span>
                  <span className="qnum-tag">#{m.question.num}</span>
                </div>
                <p className="mistake-q">{m.question.question}</p>
                <div className="mistake-ans mistake-ans--wrong">
                  <span className="ans-lbl">Ваш ответ:</span>{' '}
                  {m.question.shuffledOptions[m.selectedIndex]}
                </div>
                <div className="mistake-ans mistake-ans--right">
                  <span className="ans-lbl">Правильно:</span>{' '}
                  {m.question.shuffledOptions[m.correctIndex]}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
