// Five Letters progress: each day's guesses, the player's stats, and the
// status the homepage shows.

import { answerFor, newGame, scoreGuess, LENGTH, MAX_GUESSES } from './logic.js';
import { saveGame, finishDate, summarise } from '../shared/game-stats.js';
import { LAUNCH_DATE, addDays, puzzleNumber } from '../shared/day.js';

export const dayKey = n => `five-letters:day:${n}`;
const dayOf = n => addDays(LAUNCH_DATE, n - 1);

function validGuesses(record) {
  const g = record?.guesses;
  const ok = Array.isArray(g) && g.length <= MAX_GUESSES
    && g.every(w => typeof w === 'string' && new RegExp(`^[a-z]{${LENGTH}}$`).test(w));
  return ok ? g : [];
}

/** Puzzle `n` as saved, or a fresh game if nothing valid is saved. */
export function loadDay(store, n) {
  return newGame(answerFor(n), validGuesses(store.get(dayKey(n), null)));
}

/**
 * Save puzzle `n`; `today` is the UK date now, kept if the game is over. A
 * finished puzzle stays as it was, whatever an out-of-date page tries to save.
 */
export function saveDay(store, n, game, today) {
  if (loadDay(store, n).status !== 'playing') return;
  saveGame(store, dayKey(n), { guesses: game.guesses }, { over: game.status !== 'playing', ownDay: dayOf(n), today, stateNow: () => dayState(store, n) });
}

/** How puzzle `n` stands: 'none' (no such puzzle), 'unplayed', 'playing', 'won' or 'lost'. */
export function dayState(store, n) {
  if (n < 1) return 'none';
  const { status, guesses } = loadDay(store, n);
  return status === 'playing' && !guesses.length ? 'unplayed' : status;
}

/** The player's statistics on the UK date `today`. */
export function loadStats(store, today) {
  const results = [];
  const todayN = puzzleNumber(today);
  for (let n = 1; n <= todayN; n++) {
    const { status, guesses } = loadDay(store, n);
    if (status === 'playing') continue;
    const won = status === 'won';
    results.push({ n, won, bucket: won ? guesses.length - 1 : null, onDay: finishDate(store.get(dayKey(n), null)) === dayOf(n) });
  }
  return summarise(results, todayN, MAX_GUESSES);
}

/** What the homepage card shows for today. */
export function homeStatus(store, today) {
  const game = loadDay(store, puzzleNumber(today));
  const marks = game.guesses.map(g => scoreGuess(g, game.answer));
  if (game.status === 'won') return { state: 'won', label: `Solved in ${game.guesses.length}`, marks };
  if (game.status === 'lost') return { state: 'lost', label: `Missed: the word was ${game.answer.toUpperCase()}`, marks };
  if (game.guesses.length) return { state: 'playing', label: 'In progress', marks };
  return { state: 'unplayed', label: 'Play today →', marks };
}
