// Ten Stories rules. Pure functions with no DOM access, so they can be tested
// directly; game.js connects them to the page.
//
// A game is { answers, correct, asked, seconds }. `answers` holds the option
// chosen for each question so far, or null where time ran out, and `correct`
// whether each was right. `asked` is when the question now on the page was
// first shown, so that its clock runs on through a reload; it is null between
// questions. `seconds` is how long that question allows.

export const QUESTIONS = 10;
export const SECONDS = 15;
export const EXTRA_SECONDS = 30;

/** A seeded random number generator (mulberry32), returning [0, 1). */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The options for question `i` of quiz `n`, shuffled the same way every time. */
export function optionsFor(quiz, n, i) {
  const { answer, wrong } = quiz.questions[i];
  const rand = seeded((n * QUESTIONS + i) * 2654435761);
  const out = [answer, ...wrong];
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(rand() * (k + 1));
    [out[k], out[j]] = [out[j], out[k]];
  }
  return out;
}

export const newGame = () => ({ answers: [], correct: [], asked: null, seconds: SECONDS });

/** A game from its saved record, keeping only what makes sense. */
export function validGame(saved) {
  const { answers, correct, asked, seconds } = saved ?? {};
  const ok = Array.isArray(answers) && Array.isArray(correct)
    && answers.length === correct.length && answers.length <= QUESTIONS
    && answers.every(a => a === null || typeof a === 'string') && correct.every(c => typeof c === 'boolean');
  if (!ok) return newGame();
  return {
    answers,
    correct,
    asked: Number.isFinite(asked) && answers.length < QUESTIONS ? asked : null,
    seconds: seconds === EXTRA_SECONDS ? EXTRA_SECONDS : SECONDS,
  };
}

export const isDone = game => game.answers.length >= QUESTIONS;
export const hasStarted = game => game.answers.length > 0 || game.asked !== null;
export const score = game => game.correct.filter(Boolean).length;

/** Show the next question at the time `now`, in ms, allowing `seconds` for it. */
export function ask(game, now, seconds = SECONDS) {
  return isDone(game) || game.asked !== null ? game : { ...game, asked: now, seconds };
}

/** Milliseconds left for the question on the page. */
export function timeLeft(game, now) {
  const all = game.seconds * 1000;
  return game.asked === null ? all : Math.min(all, Math.max(0, all - (now - game.asked)));
}

/** Answer the question on the page with `option`, which counts for nothing once time is up. */
export function answer(game, quiz, option, now) {
  if (game.asked === null) return game;
  const chosen = timeLeft(game, now) > 0 ? option : null;
  const right = chosen === quiz.questions[game.answers.length].answer;
  return { ...game, answers: [...game.answers, chosen], correct: [...game.correct, right], asked: null };
}

const VERDICTS = ['Front-page stuff!', 'Well read!', 'Keeping up nicely', 'Skimmed the headlines', 'No news is good news'];

/** What to say about a final score. A special quiz has its own `verdicts`, best first. */
export function verdict(points, verdicts = VERDICTS) {
  if (points === QUESTIONS) return verdicts[0];
  if (points >= 8) return verdicts[1];
  if (points >= 5) return verdicts[2];
  if (points >= 3) return verdicts[3];
  return verdicts[4];
}

/** The text that "Copy result" puts on the clipboard. */
export function shareText(n, game) {
  const row = game.correct.map((right, i) => (right ? '🟩' : game.answers[i] === null ? '⏰' : '🟥')).join('');
  return [`Ten Stories #${n} · ${score(game)}/${QUESTIONS}`, row, 'games.govier.uk'].join('\n');
}
