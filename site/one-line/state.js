// One Line progress: each day's line, time, rewinds and hints, the player's
// stats, and the status the homepage shows.

import { puzzleFor, validPath, isDone, lengthOf, LEVEL_NAMES } from './logic.js';
import { ONE_LINE_LAUNCH } from './puzzles.js';
import { clock } from '../shared/clock.js';
import { saveGame, finishDate, summarise } from '../shared/game-stats.js';
import { addDays, puzzleNumber, longDate } from '../shared/day.js';

export const dayKey = n => `one-line:day:${n}`;
const dayOf = n => addDays(ONE_LINE_LAUNCH, n - 1);

/** One Line's puzzle number for the UK date `day`. */
export function oneLineNumber(day) {
  return puzzleNumber(day, ONE_LINE_LAUNCH);
}

const whole = x => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);

/** Puzzle `n` as saved, { puzzle, path, ms, rewinds, hints }, or null if there is no puzzle `n`. */
export function loadDay(store, n) {
  const puzzle = puzzleFor(n);
  if (!puzzle) return null;
  const saved = store.get(dayKey(n), null);
  return {
    puzzle,
    path: validPath(puzzle, saved?.path),
    ms: whole(saved?.ms),
    rewinds: whole(saved?.rewinds),
    hints: whole(saved?.hints),
  };
}

/**
 * Save puzzle `n`; `today` is the UK date now, kept if the game is over. A
 * finished puzzle stays as it was, whatever an out-of-date page tries to save.
 */
export function saveDay(store, n, { path, ms, rewinds, hints }, today) {
  const { puzzle, path: old } = loadDay(store, n);
  if (isDone(puzzle, old)) return;
  saveGame(store, dayKey(n), { path, ms, rewinds, hints }, { over: isDone(puzzle, path), ownDay: dayOf(n), today, stateNow: () => dayState(store, n) });
}

/** How puzzle `n` stands: 'none' (no such puzzle), 'unplayed', 'playing' or 'won'. */
export function dayState(store, n) {
  const game = loadDay(store, n);
  if (!game) return 'none';
  if (isDone(game.puzzle, game.path)) return 'won';
  // Time only counts from the first move, so a rubbed-out line is still a start.
  return game.path.length > 1 || game.ms ? 'playing' : 'unplayed';
}

/**
 * The player's statistics on the UK date `today`. `dist` counts the puzzles
 * solved at each level and `times` holds the quickest at each, in ms, or
 * null. A puzzle solved with hints doesn't set a best time.
 */
export function loadStats(store, today) {
  const results = [];
  const times = LEVEL_NAMES.map(() => null);
  const todayN = oneLineNumber(today);
  for (let n = 1; n <= todayN; n++) {
    const game = loadDay(store, n);
    if (!game || !isDone(game.puzzle, game.path)) continue;
    const bucket = game.puzzle.level - 1;
    results.push({ n, won: true, bucket, onDay: finishDate(store.get(dayKey(n), null)) === dayOf(n) });
    if (!game.hints) times[bucket] = Math.min(times[bucket] ?? Infinity, game.ms);
  }
  const { played, dist, current, best } = summarise(results, todayN, LEVEL_NAMES.length);
  return { played, dist, current, best, times };
}

/** What the homepage card shows for today: five squares fill as the line grows. */
export function homeStatus(store, today) {
  const n = oneLineNumber(today);
  const game = loadDay(store, n);
  if (!game) {
    const label = n < 1 ? `Starts ${longDate(ONE_LINE_LAUNCH)}` : 'Back soon';
    return { state: 'unplayed', label, marks: [] };
  }
  const state = dayState(store, n);
  const special = game.puzzle.bridges.length ? { blurb: 'Bridge Thursday: the line can cross' } : {};
  if (state === 'won') return { ...special, state, label: `Solved in ${clock(game.ms)}`, marks: [Array(5).fill('correct')] };
  if (state === 'playing') {
    const filled = Math.floor((game.path.length / lengthOf(game.puzzle)) * 5);
    return { ...special, state, label: 'In progress', marks: [[0, 1, 2, 3, 4].map(i => (i < filled ? 'track' : ''))] };
  }
  return { ...special, state, label: 'Play today →', marks: [] };
}
