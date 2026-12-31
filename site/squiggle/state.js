// Squiggle progress: the words found and hints taken each day, the player's
// stats, and the status the homepage shows.
//
// Only some months of puzzles are loaded, so the calendar and stats go by the
// saved records alone: a record with a finish date is a finished puzzle.

import { puzzleFor, newGame, isDone, hintsIn, COLOURS } from './logic.js';
import { SQUIGGLE_LAUNCH, schedule } from './schedule.js';
import { saveGame, finishDate, summarise, statusWithoutPuzzle } from '../shared/game-stats.js';
import { count } from '../shared/clock.js';
import { addDays, puzzleNumber, longDate } from '../shared/day.js';

export const dayKey = n => `squiggle:day:${n}`;
const dayOf = n => addDays(SQUIGGLE_LAUNCH, n - 1);
export const HINT_BUCKETS = 5; // finished with 0 to 3 hints, then 4 or more

/** Squiggle's puzzle number for the UK date `day`. */
export function squiggleNumber(day) {
  return puzzleNumber(day, SQUIGGLE_LAUNCH);
}

/** Puzzle `n` as saved, or null if there is none or its month isn't loaded. */
export function loadDay(store, n) {
  const puzzle = puzzleFor(n);
  return puzzle && newGame(puzzle, store.get(dayKey(n), null));
}

/**
 * Save puzzle `n`; `today` is the UK date now, kept if the game is over. A
 * finished puzzle stays as it was, whatever an out-of-date page tries to save.
 */
export function saveDay(store, n, game, today) {
  if (dayState(store, n) === 'won') return;
  const { found, hinted } = game;
  saveGame(store, dayKey(n), { found, hinted }, { over: isDone(game), ownDay: dayOf(n), today, stateNow: () => dayState(store, n) });
}

const isSome = list => Array.isArray(list) && list.some(x => Number.isInteger(x));

/** How puzzle `n` stands: 'none' (no such puzzle), 'unplayed', 'playing' or 'won'. */
export function dayState(store, n) {
  if (!schedule.has(n)) return 'none';
  const saved = store.get(dayKey(n), null);
  if (finishDate(saved)) return 'won';
  return isSome(saved?.found) || (isSome(saved?.hinted) && saved.hinted.some(h => h > 0)) ? 'playing' : 'unplayed';
}

/** The player's statistics on the UK date `today`. `dist` counts the puzzles finished by the hints they took. */
export function loadStats(store, today) {
  const results = [];
  const todayN = squiggleNumber(today);
  for (let n = 1; n <= Math.min(todayN, schedule.count); n++) {
    if (dayState(store, n) !== 'won') continue;
    const saved = store.get(dayKey(n), null);
    const hints = isSome(saved.hinted) ? hintsIn({ hinted: saved.hinted.map(h => ([1, 2].includes(h) ? h : 0)) }) : 0;
    results.push({ n, won: true, bucket: Math.min(hints, HINT_BUCKETS - 1), onDay: finishDate(saved) === dayOf(n) });
  }
  const { played, dist, current, best } = summarise(results, todayN, HINT_BUCKETS);
  return { played, dist, current, best };
}

/** What the homepage card shows for today: a square in its colour for each word found. */
export function homeStatus(store, today) {
  const n = squiggleNumber(today);
  if (!schedule.has(n)) {
    const label = n < 1 ? `Starts ${longDate(SQUIGGLE_LAUNCH)}` : 'Back soon';
    return { state: 'unplayed', label, marks: [] };
  }
  const state = dayState(store, n);
  const game = loadDay(store, n);
  if (!game) return statusWithoutPuzzle(state, { won: 'All words found' });
  const { words } = game.puzzle;
  if (state === 'unplayed') return { state, label: 'Play today →', marks: [] };
  const marks = [words.map((_, i) => (game.found.includes(i) ? `heat-${(i % COLOURS) + 1}` : ''))];
  if (state === 'won') return { state, label: `All ${count(words.length, 'word')} found`, marks };
  return { state, label: `${game.found.length} of ${words.length} words`, marks };
}
