import React, { useMemo, useState } from 'react';
import base1Data from './data/base1.json';
import base2Data from './data/base2.json';
import CountdownTimer from './components/CountdownTimer';
import QuizView from './components/QuizView';
import ResultView from './components/ResultView';
import {
  clearProgress,
  loadProgress,
  recordQuestionAnswer,
  recordSessionResult,
} from './utils/storage';
import {
  buildMixedExamQuestions,
  getQuestionsStats,
  prepareQuestion,
  shuffleArray,
} from './utils/quiz';

export default function App() {
  const [progress, setProgress] = useState(loadProgress);
  const [activeBase, setActiveBase] = useState(1);
  const [session, setSession] = useState(null);
  const [finishedResults, setFinishedResults] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const allBase1Questions = useMemo(
    () => base1Data.sections.flatMap((s) => s.questions),
    []
  );
  const allBase2Questions = useMemo(
    () => base2Data.sections.flatMap((s) => s.questions),
    []
  );
  const allQuestions = useMemo(
    () => [...allBase1Questions, ...allBase2Questions],
    [allBase1Questions, allBase2Questions]
  );

  const overallStats = useMemo(
    () => getQuestionsStats(allQuestions, progress.questions),
    [allQuestions, progress.questions]
  );
  const base1Stats = useMemo(
    () => getQuestionsStats(allBase1Questions, progress.questions),
    [allBase1Questions, progress.questions]
  );
  const base2Stats = useMemo(
    () => getQuestionsStats(allBase2Questions, progress.questions),
    [allBase2Questions, progress.questions]
  );

  const savedMistakes = useMemo(
    () =>
      allQuestions.filter((q) => {
        const rec = progress.questions[q.id];
        return rec && rec.wrong > 0 && !rec.lastCorrect;
      }),
    [allQuestions, progress.questions]
  );

  const startSection = (baseNum, section) => {
    setFinishedResults(null);
    setSession({
      mode: 'section',
      baseNum,
      sectionId: section.id,
      sectionRef: section,
      title: `База ${baseNum} · Раздел ${section.number}`,
      subtitle: section.title,
      questions: shuffleArray(section.questions).map(prepareQuestion),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startMixedExam = () => {
    setFinishedResults(null);
    setSession({
      mode: 'mixed',
      title: 'Смешанный режим (Экзамен)',
      subtitle: '30 случайных из Базы 1 + 10 случайных из Базы 2',
      questions: buildMixedExamQuestions(base1Data, base2Data, 30, 10),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startMistakesDrill = (customList) => {
    const source = customList || savedMistakes;
    if (!source || source.length === 0) return;
    setFinishedResults(null);
    setSession({
      mode: 'mistakes',
      title: 'Работа над ошибками',
      subtitle: `${source.length} вопросов для закрепления`,
      questions: shuffleArray(source).map(prepareQuestion),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAnswer = (questionId, isCorrect) => {
    setProgress((prev) => recordQuestionAnswer(prev, questionId, isCorrect));
  };

  const handleComplete = (results) => {
    const score = results.filter((r) => r.isCorrect).length;
    setProgress((prev) => recordSessionResult(prev, session, score, results.length));
    setFinishedResults(results);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetry = () => {
    if (!session) return;
    if (session.mode === 'mixed') {
      startMixedExam();
    } else if (session.mode === 'section' && session.sectionRef) {
      startSection(session.baseNum, session.sectionRef);
    } else {
      startMistakesDrill(session.questions);
    }
  };

  const handleResetProgress = () => {
    setProgress(clearProgress());
    setConfirmReset(false);
  };

  if (session && finishedResults) {
    return (
      <main className="app-container">
        <ResultView
          session={session}
          results={finishedResults}
          onRetry={handleRetry}
          onRetryMistakes={(qs) => startMistakesDrill(qs)}
          onHome={() => {
            setSession(null);
            setFinishedResults(null);
          }}
        />
      </main>
    );
  }

  if (session) {
    return (
      <main className="app-container">
        <QuizView
          session={session}
          onAnswer={handleAnswer}
          onComplete={handleComplete}
          onExit={() => {
            setSession(null);
            setFinishedResults(null);
          }}
        />
      </main>
    );
  }

  const currentBase = activeBase === 1 ? base1Data : base2Data;
  const currentBaseStats = activeBase === 1 ? base1Stats : base2Stats;

  return (
    <main className="app-container">
      <header className="app-header">
        <div className="brand-row">
          <div className="brand-icon" aria-hidden="true">⚡</div>
          <div>
            <h1 className="app-title">Электроника и схемотехника</h1>
            <p className="app-subtitle">Тренажёр подготовки · {allQuestions.length} проверенных вопросов</p>
          </div>
        </div>
      </header>

      <CountdownTimer />

      {/* Overall localStorage Progress Card */}
      <section className="card progress-card" aria-label="Общий прогресс">
        <div className="progress-header">
          <div>
            <span className="card-kicker">ВАШ ПРОГРЕСС</span>
            <div className="progress-big">
              {overallStats.mastered}{' '}
              <span className="progress-total">/ {overallStats.total} вопросов</span>
            </div>
          </div>
          <span className="progress-pct-badge">{overallStats.percent}%</span>
        </div>

        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${overallStats.percent}%` }} />
        </div>

        <div className="progress-substats">
          <span>База 1: {base1Stats.mastered}/{base1Stats.total}</span>
          <span>База 2: {base2Stats.mastered}/{base2Stats.total}</span>
        </div>

        {savedMistakes.length > 0 && (
          <button
            type="button"
            className="btn-mistakes-banner"
            onClick={() => startMistakesDrill()}
          >
            <span>Повторить проблемные вопросы</span>
            <span className="badge-err">{savedMistakes.length}</span>
          </button>
        )}
      </section>

      {/* Mixed Exam Mode Card */}
      <section className="card mixed-card">
        <div className="mixed-top">
          <span className="mixed-badge">СМЕШАННЫЙ РЕЖИМ</span>
          {progress.mixed.attempts > 0 && (
            <span className="mixed-best">
              Лучший: {progress.mixed.bestScore}/40 · Попыток: {progress.mixed.attempts}
            </span>
          )}
        </div>
        <h2 className="mixed-title">Пробный экзамен · 40 вопросов</h2>
        <p className="mixed-desc">
          30 случайных вопросов из Базы 1 и 10 случайных вопросов из Базы 2 в перемешанном порядке.
        </p>
        <button type="button" className="btn-primary btn-full" onClick={startMixedExam}>
          Начать смешанный тест (30 + 10)
        </button>
      </section>

      {/* Two Databases Switcher */}
      <section className="bases-section">
        <div className="segmented-control" role="tablist" aria-label="Выбор базы вопросов">
          <button
            type="button"
            role="tab"
            aria-selected={activeBase === 1}
            className={`seg-btn ${activeBase === 1 ? 'seg-btn--active' : ''}`}
            onClick={() => setActiveBase(1)}
          >
            <span className="seg-title">База 1</span>
            <span className="seg-sub">{base1Data.totalQuestions} вопр. · {base1Stats.percent}%</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeBase === 2}
            className={`seg-btn ${activeBase === 2 ? 'seg-btn--active' : ''}`}
            onClick={() => setActiveBase(2)}
          >
            <span className="seg-title">База 2</span>
            <span className="seg-sub">{base2Data.totalQuestions} вопр. · {base2Stats.percent}%</span>
          </button>
        </div>

        <div className="base-info-bar">
          <div>
            <h2 className="base-heading">{currentBase.title}</h2>
            <p className="base-sub">{currentBase.subtitle}</p>
          </div>
          <span className="base-pill">10 разделов</span>
        </div>

        <div className="sections-grid">
          {currentBase.sections.map((sec) => {
            const secStats = getQuestionsStats(sec.questions, progress.questions);
            const secRecord = progress.sections[sec.id];
            const isComplete = secStats.percent === 100;

            return (
              <button
                key={sec.id}
                type="button"
                className={`section-card ${isComplete ? 'section-card--done' : ''}`}
                onClick={() => startSection(activeBase, sec)}
              >
                <div className="section-card-top">
                  <span className="section-num">Раздел {sec.number}</span>
                  <span className="section-count">{sec.questions.length} вопр.</span>
                </div>
                <h3 className="section-title">{sec.title}</h3>
                <div className="section-card-bottom">
                  <div className="progress-track progress-track--xs">
                    <div
                      className={`progress-fill ${isComplete ? 'progress-fill--done' : ''}`}
                      style={{ width: `${secStats.percent}%` }}
                    />
                  </div>
                  <div className="section-meta-row">
                    <span>Освоено: {secStats.mastered}/{secStats.total}</span>
                    {secRecord && (
                      <span className="section-best">Рекорд: {secRecord.bestPercent}%</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="base-footer-note">
          Освоено в {currentBase.title}: {currentBaseStats.mastered} из {currentBaseStats.total} ({currentBaseStats.percent}%)
        </div>
      </section>

      <footer className="app-footer">
        {!confirmReset ? (
          <button
            type="button"
            className="btn-reset-link"
            onClick={() => setConfirmReset(true)}
          >
            Сбросить прогресс
          </button>
        ) : (
          <div className="reset-confirm">
            <span>Сбросить всю статистику?</span>
            <button type="button" className="btn-danger-sm" onClick={handleResetProgress}>
              Да, сбросить
            </button>
            <button type="button" className="btn-ghost-sm" onClick={() => setConfirmReset(false)}>
              Отмена
            </button>
          </div>
        )}
      </footer>
    </main>
  );
}
