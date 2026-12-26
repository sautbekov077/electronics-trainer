/**
 * Fisher-Yates shuffle returning a new array.
 */
export function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Checks whether an option refers to other options by position (e.g. "Перечисленные", "Все ответы...").
 */
function hasPositionalReference(options) {
  return options.some((opt) =>
    /(все\s+перечисленн|перечисленн|всем\s+перечисленн|для\s+всего\s+перечисленн)/i.test(opt)
  );
}

function isTailOption(text) {
  return /^(все\s+ответы|нет\s+правильн|не\s+правильн)/i.test(text.trim());
}

/**
 * Prepares a question for a quiz session with shuffled options (when safe)
 * and computes the updated correctIndex.
 */
export function prepareQuestion(q) {
  const indexed = q.options.map((text, idx) => ({
    text,
    isCorrect: idx === q.correctIndex,
  }));

  let arranged;
  if (hasPositionalReference(q.options)) {
    // Keep original order when options reference each other ("Перечисленные")
    arranged = indexed;
  } else {
    const tail = indexed.filter((o) => isTailOption(o.text));
    const regular = shuffleArray(indexed.filter((o) => !isTailOption(o.text)));
    arranged = [...regular, ...tail];
  }

  return {
    ...q,
    shuffledOptions: arranged.map((o) => o.text),
    shuffledCorrectIndex: arranged.findIndex((o) => o.isCorrect),
  };
}

/**
 * Builds a mixed exam session: 30 random questions from Base 1 + 10 random questions from Base 2.
 */
export function buildMixedExamQuestions(base1, base2, count1 = 30, count2 = 10) {
  const allBase1 = base1.sections.flatMap((s) => s.questions);
  const allBase2 = base2.sections.flatMap((s) => s.questions);

  const picked1 = shuffleArray(allBase1).slice(0, Math.min(count1, allBase1.length));
  const picked2 = shuffleArray(allBase2).slice(0, Math.min(count2, allBase2.length));

  return shuffleArray([...picked1, ...picked2]).map(prepareQuestion);
}

/**
 * Computes mastery stats for a list of questions against saved progress.
 */
export function getQuestionsStats(questions, progressMap) {
  let mastered = 0;
  let wrongLast = 0;
  let answered = 0;

  for (const q of questions) {
    const rec = progressMap[q.id];
    if (rec && (rec.correct > 0 || rec.wrong > 0)) {
      answered++;
      if (rec.lastCorrect) mastered++;
      else wrongLast++;
    }
  }

  const total = questions.length;
  const percent = total > 0 ? Math.round((mastered / total) * 100) : 0;
  return { total, mastered, answered, wrongLast, percent };
}
