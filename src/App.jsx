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

function padIndex(n) {
  return String(n).padStart(2, '0');
}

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
      title: `База ${baseNum} · Раздел ${padIndex(section.number)}`,
      subtitle: section.title,
      questions: shuffleArray(section.questions).map(prepareQuestion),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startMixedExam = () => {
    setFinishedResults(null);
    setSession({
      mode: 'mixed',
      title: 'Смешанный режим',
      subtitle: '30 из Базы 1 + 10 из Базы 2',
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
      subtitle: `${source.length} вопросов`,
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
      <div className="app">
        <header className="appbar">
          <div className="appbar-inner">
            <div className="brand">
              <div className="brand-mark" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                  <path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5" />
                </svg>
              </div>
              <div className="brand-text">
                <span className="brand-name">Электроника</span>
                <span className="brand-sub">СХЕМОТЕХНИКА · ИТОГИ</span>
              </div>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setSession(null);
                setFinishedResults(null);
              }}
              aria-label="На главную"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 10.5 12 3l9 7.5" />
                <path d="M5 9.5V20h14V9.5" />
              </svg>
            </button>
          </div>
        </header>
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
      </div>
    );
  }

  if (session) {
    return (
      <div className="app">
        <QuizView
          session={session}
          onAnswer={handleAnswer}
          onComplete={handleComplete}
          onExit={() => {
            setSession(null);
            setFinishedResults(null);
          }}
        />
      </div>
    );
  }

  const currentBase = activeBase === 1 ? base1Data : base2Data;
  const currentBaseStats = activeBase === 1 ? base1Stats : base2Stats;

  return (
    <div className="app">
      {/* Sticky Glass AppBar */}
      <header className="appbar">
        <div className="appbar-inner">
          <div className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                <rect x="6" y="6" width="12" height="12" rx="2" />
                <path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5" />
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-name">Электроника</span>
              <span className="brand-sub">СХЕМОТЕХНИКА · ТРЕНАЖЁР</span>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={startMixedExam}
            title="Быстрый старт: смешанный экзамен 30+10"
            aria-label="Начать смешанный экзамен"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="6 4 20 12 6 20 6 4" />
            </svg>
          </button>
        </div>
      </header>

      <main className="page">
        {/* Crimson Editorial Hero Card with Countdown & Mixed Exam CTA */}
        <section className="hero">
          <svg className="hero-mark" viewBox="0 0 200 200" aria-hidden="true">
            <g stroke="#fff" strokeWidth="5" fill="none">
              <rect x="52" y="52" width="96" height="96" rx="18" />
              <line x1="76" y1="22" x2="76" y2="52" />
              <line x1="100" y1="22" x2="100" y2="52" />
              <line x1="124" y1="22" x2="124" y2="52" />
              <line x1="76" y1="148" x2="76" y2="178" />
              <line x1="100" y1="148" x2="100" y2="178" />
              <line x1="124" y1="148" x2="124" y2="178" />
              <line x1="22" y1="76" x2="52" y2="76" />
              <line x1="22" y1="100" x2="52" y2="100" />
              <line x1="22" y1="124" x2="52" y2="124" />
              <line x1="148" y1="76" x2="178" y2="76" />
              <line x1="148" y1="100" x2="178" y2="100" />
              <line x1="148" y1="124" x2="178" y2="124" />
              <circle cx="100" cy="100" r="18" fill="#0e8a5f" stroke="#fff" />
            </g>
          </svg>

          <div className="hero-inner">
            <CountdownTimer />

            <h1 className="hero-title">
              Электроника и схемотехника
              <span>2 базы · 20 разделов · подробные разборы</span>
            </h1>

            <div className="hero-stats">
              <div className="hero-stat">
                <strong>{overallStats.percent}%</strong>
                <span>Освоено ({overallStats.mastered}/{overallStats.total})</span>
              </div>
              <div className="hero-stat">
                <strong>{base1Stats.mastered}/{base1Stats.total}</strong>
                <span>База 1</span>
              </div>
              <div className="hero-stat">
                <strong>{base2Stats.mastered}/{base2Stats.total}</strong>
                <span>База 2</span>
              </div>
            </div>

            <button type="button" className="btn btn-light btn-block" onClick={startMixedExam}>
              <span>Смешанный экзамен · 30 + 10 вопросов</span>
              <span aria-hidden="true">→</span>
            </button>

            {progress.mixed.attempts > 0 && (
              <div className="hero-mixed-note">
                Лучший результат экзамена: {progress.mixed.bestScore} из 40 · Попыток: {progress.mixed.attempts}
              </div>
            )}
          </div>
        </section>

        {/* Overall Progress Strip */}
        <section className="card overall-card">
          <div className="overall-top">
            <div>
              <span className="kicker">ОБЩИЙ ПРОГРЕСС</span>
              <div className="overall-nums">
                <strong>{overallStats.mastered}</strong> из {overallStats.total} вопросов освоено
              </div>
            </div>
            <span className="emerald-badge">{overallStats.percent}%</span>
          </div>
          <div className="bar">
            <i style={{ width: `${overallStats.percent}%` }} />
          </div>
        </section>

        {/* Mistakes Banner if any */}
        {savedMistakes.length > 0 && (
          <button
            type="button"
            className="mistake-banner"
            onClick={() => startMistakesDrill()}
          >
            <div className="mistake-banner-left">
              <span className="mistake-dot" aria-hidden="true" />
              <div>
                <strong>Работа над ошибками</strong>
                <span>Закрепить вопросы, в которых были ошибки</span>
              </div>
            </div>
            <span className="mistake-count">{savedMistakes.length}</span>
          </button>
        )}

        {/* Home Info Tip */}
        <div className="home-note">
          После каждого ответа открывается подробное объяснение того, как устроен логический элемент, схема или формула.
        </div>

        {/* Base 1 / Base 2 Switcher */}
        <section className="bases-block" id="sections-list">
          <div className="base-tabs" role="tablist" aria-label="Выбор базы вопросов">
            <button
              type="button"
              role="tab"
              aria-selected={activeBase === 1}
              className={`base-tab ${activeBase === 1 ? 'is-active' : ''}`}
              onClick={() => setActiveBase(1)}
            >
              <strong>База 1</strong>
              <span>{base1Data.totalQuestions} вопр. · {base1Stats.percent}%</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeBase === 2}
              className={`base-tab ${activeBase === 2 ? 'is-active' : ''}`}
              onClick={() => setActiveBase(2)}
            >
              <strong>База 2</strong>
              <span>{base2Data.totalQuestions} вопр. · {base2Stats.percent}%</span>
            </button>
          </div>

          <div className="section-head">
            <div>
              <h2>{currentBase.title}</h2>
              <p className="section-head-sub">{currentBase.subtitle}</p>
            </div>
            <span className="pill">10 разделов</span>
          </div>

          <div className="sections-list">
            {currentBase.sections.map((sec) => {
              const secStats = getQuestionsStats(sec.questions, progress.questions);
              const secRecord = progress.sections[sec.id];

              return (
                <button
                  key={sec.id}
                  type="button"
                  className="section-card"
                  onClick={() => startSection(activeBase, sec)}
                >
                  <div className="section-index">{padIndex(sec.number)}</div>

                  <div className="section-body">
                    <div className="section-top-row">
                      <h3 className="section-title">{sec.title}</h3>
                    </div>
                    <div className="bar bar--sm">
                      <i style={{ width: `${secStats.percent}%` }} />
                    </div>
                    <div className="section-meta">
                      <span>{secStats.mastered} / {secStats.total} освоено</span>
                      {secRecord ? (
                        <span className="section-best">Рекорд {secRecord.bestPercent}%</span>
                      ) : (
                        <span>{sec.questions.length} вопр.</span>
                      )}
                    </div>
                  </div>

                  <span className="section-chevron" aria-hidden="true">›</span>
                </button>
              );
            })}
          </div>

          <p className="base-summary-note">
            В {currentBase.title} освоено {currentBaseStats.mastered} из {currentBaseStats.total} вопросов ({currentBaseStats.percent}%)
          </p>
        </section>

        {/* Reset Progress Footer */}
        <footer className="page-footer">
          {!confirmReset ? (
            <button
              type="button"
              className="reset-link"
              onClick={() => setConfirmReset(true)}
            >
              Сбросить весь прогресс
            </button>
          ) : (
            <div className="reset-confirm">
              <span>Удалить сохранённый прогресс?</span>
              <button type="button" className="btn-reset-yes" onClick={handleResetProgress}>
                Да, сбросить
              </button>
              <button type="button" className="btn-reset-no" onClick={() => setConfirmReset(false)}>
                Отмена
              </button>
            </div>
          )}
        </footer>
      </main>

      {/* Bottom Floating / Pinned Glass Navigation */}
      <nav className="bottom-nav" aria-label="Основная навигация">
        <button
          type="button"
          className={`nav-item ${activeBase === 1 ? 'is-active' : ''}`}
          onClick={() => {
            setActiveBase(1);
            document.getElementById('sections-list')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
          </svg>
          <span>База 1</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeBase === 2 ? 'is-active' : ''}`}
          onClick={() => {
            setActiveBase(2);
            document.getElementById('sections-list')?.scrollIntoView({ behavior: 'smooth' });
          }}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
          <span>База 2</span>
        </button>

        <button
          type="button"
          className="nav-item"
          onClick={startMixedExam}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 3 21 3 21 8" />
            <line x1="4" y1="20" x2="21" y2="3" />
            <polyline points="21 16 21 21 16 21" />
            <line x1="15" y1="15" x2="21" y2="21" />
            <line x1="4" y1="4" x2="9" y2="9" />
          </svg>
          <span>Экзамен</span>
        </button>
      </nav>
    </div>
  );
}
