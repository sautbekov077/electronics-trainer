const STORAGE_KEY = 'electronics_trainer_progress_v1';

const defaultProgress = {
  questions: {}, // { [qId]: { correct: number, wrong: number, lastCorrect: boolean } }
  sections: {},  // { [sectionId]: { bestPercent: number, attempts: number, lastScore: number, total: number } }
  mixed: {
    attempts: 0,
    bestScore: 0,
    lastScore: null,
  },
};

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredCloneSafe(defaultProgress);
    const parsed = JSON.parse(raw);
    return {
      questions: parsed?.questions && typeof parsed.questions === 'object' ? parsed.questions : {},
      sections: parsed?.sections && typeof parsed.sections === 'object' ? parsed.sections : {},
      mixed: {
        attempts: Number(parsed?.mixed?.attempts) || 0,
        bestScore: Number(parsed?.mixed?.bestScore) || 0,
        lastScore: typeof parsed?.mixed?.lastScore === 'number' ? parsed.mixed.lastScore : null,
      },
    };
  } catch {
    return structuredCloneSafe(defaultProgress);
  }
}

export function saveProgress(progress) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or private mode errors gracefully
  }
}

export function clearProgress() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
  return structuredCloneSafe(defaultProgress);
}

export function recordQuestionAnswer(progress, questionId, isCorrect) {
  const prev = progress.questions[questionId] || { correct: 0, wrong: 0, lastCorrect: false };
  const next = {
    ...progress,
    questions: {
      ...progress.questions,
      [questionId]: {
        correct: prev.correct + (isCorrect ? 1 : 0),
        wrong: prev.wrong + (isCorrect ? 0 : 1),
        lastCorrect: isCorrect,
      },
    },
  };
  saveProgress(next);
  return next;
}

export function recordSessionResult(progress, sessionMeta, score, total) {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  let next = { ...progress };

  if (sessionMeta.mode === 'section' && sessionMeta.sectionId) {
    const prev = progress.sections[sessionMeta.sectionId] || {
      bestPercent: 0,
      attempts: 0,
      lastScore: 0,
      total,
    };
    next = {
      ...progress,
      sections: {
        ...progress.sections,
        [sessionMeta.sectionId]: {
          bestPercent: Math.max(prev.bestPercent, percent),
          attempts: prev.attempts + 1,
          lastScore: score,
          total,
        },
      },
    };
  } else if (sessionMeta.mode === 'mixed') {
    next = {
      ...progress,
      mixed: {
        attempts: progress.mixed.attempts + 1,
        bestScore: Math.max(progress.mixed.bestScore, score),
        lastScore: score,
      },
    };
  }

  saveProgress(next);
  return next;
}

function structuredCloneSafe(obj) {
  return JSON.parse(JSON.stringify(obj));
}
