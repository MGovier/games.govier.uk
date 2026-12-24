// Ten Stories progress: each day's answers, the player's stats, and the status
// the homepage shows. All of it comes from the saved records alone, as only the
// quiz being played is loaded.

import { hasStarted, isDone, score, validGame, QUESTIONS } from './logic.js';
import { TEN_STORIES_LAUNCH, dayOf, quizFor, tenStoriesNumber } from './quizzes.js';
import { saveGame, finishDate } from '../shared/game-stats.js';
import { longDate } from '../shared/day.js';

export const dayKey = n => `ten-stories:day:${n}`;

// The bars in the scores chart, by their lowest score.
export const BARS = [{ from: 0, label: '0–2' }, { from: 3, label: '3–4' }, { from: 5, label: '5–6' }, { from: 7, label: '7–8' }, { from: 9, label: '9–10' }];
export const barFor = points => BARS.findLastIndex(b => points >= b.from);

/** Quiz `n`'s game as saved. */
export const loadDay = (store, n) => validGame(store.get(dayKey(n), null));

/**
 * Save quiz `n`. `previous` is the day of the quiz before it, or null, and
 * `today` the UK date now, kept if the game is over. A finished quiz stays as
 * it was, whatever an out-of-date page tries to save.
 */
export function saveDay(store, n, game, previous, today) {
  if (isDone(loadDay(store, n))) return;
  saveGame(store, dayKey(n), { ...game, previous }, { over: isDone(game), ownDay: dayOf(n), today, stateNow: () => dayState(store, n) });
}

/** How quiz `n` stands: 'none' (before the first), 'unplayed', 'playing' or 'won', which is finished whatever the score. */
export function dayState(store, n) {
  if (n < 1) return 'none';
  const game = loadDay(store, n);
  return isDone(game) ? 'won' : hasStarted(game) ? 'playing' : 'unplayed';
}

/**
 * The player's statistics on the UK date `today`. The streak counts quizzes
 * finished on their own day, and passes over days that had none. `latest` is
 * the latest quiz, { day, quiz }, or null if that isn't known.
 */
export function loadStats(store, today, latest) {
  const dist = Array(BARS.length).fill(0);
  let played = 0;
  let points = 0;
  let run = 0;
  let last = null; // the day of the last quiz in the run
  let best = 0;
  const todayN = tenStoriesNumber(today);
  for (let n = 1; n <= todayN; n++) {
    const saved = store.get(dayKey(n), null);
    const game = validGame(saved);
    if (!isDone(game)) continue;
    played++;
    points += score(game);
    dist[barFor(score(game))]++;
    if (finishDate(saved) !== dayOf(n)) continue; // caught up later
    run = last !== null && last === saved.previous ? run + 1 : 1;
    last = dayOf(n);
    best = Math.max(best, run);
  }
  // Until today's quiz is finished, the streak is the one up to the quiz before.
  const needed = !latest ? dayOf(todayN - 1) : latest.day === today ? latest.quiz.previous ?? today : latest.day;
  const alive = last !== null && last >= needed;
  return { played, average: played ? points / played : null, dist, current: alive ? run : 0, best };
}

/** What the homepage card shows for today: a square for every two points. */
export function homeStatus(store, today) {
  const n = tenStoriesNumber(today);
  if (n < 1) return { state: 'unplayed', label: `Starts ${longDate(TEN_STORIES_LAUNCH)}`, marks: [] };
  const state = dayState(store, n);
  const game = loadDay(store, n);
  const title = quizFor(today)?.title; // only a special quiz has one
  const special = title ? { blurb: title } : {};
  const squares = (count, mark) => [[1, 2, 3, 4, 5].map(i => (count >= i * 2 ? mark : ''))];
  if (state === 'won') return { state, label: `${score(game)} out of ${QUESTIONS}`, marks: squares(score(game), 'correct'), ...special };
  if (state === 'playing') return { state, label: 'In progress', marks: squares(game.answers.length, 'track'), ...special };
  return { state, label: quizFor(today) === null ? 'No new quiz today' : 'Play today →', marks: [], ...special };
}
