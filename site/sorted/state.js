// Sorted progress: each day's guesses and tile order, the player's stats,
// and the status the homepage shows.

import { puzzleFor, newGame, startOrder, sameSet, MAX_MISTAKES } from './logic.js';
import { SORTED_LAUNCH } from './puzzles.js';
import { saveGame, finishDate, summarise } from '../shared/game-stats.js';
import { addDays, puzzleNumber, longDate } from '../shared/day.js';

export const dayKey = n => `sorted:day:${n}`;
const dayOf = n => addDays(SORTED_LAUNCH, n - 1);
const DIST = MAX_MISTAKES + 1; // wins with 0..3 mistakes, then losses

/** Sorted's puzzle number for the UK date `day`. */
export function sortedNumber(day) {
  return puzzleNumber(day, SORTED_LAUNCH);
}

const isTiles = g => Array.isArray(g) && g.every(t => typeof t === 'string');

/** Puzzle `n` as saved, { game, order }, or null if there is no puzzle `n`. */
export function loadDay(store, n) {
  const puzzle = puzzleFor(n);
  if (!puzzle) return null;
  const saved = store.get(dayKey(n), null);
  const guesses = Array.isArray(saved?.guesses) ? saved.guesses : [];
  // newGame stops at the first guess that doesn't fit, so only the valid
  // start of the saved guesses (and nothing after the game ended) is kept.
  const valid = [];
  for (const g of guesses) {
    if (!isTiles(g)) break;
    valid.push(g);
  }
  const game = newGame(puzzle, valid);
  const tiles = puzzle.groups.flatMap(g => g.tiles);
  const order = Array.isArray(saved?.order) && saved.order.length === tiles.length
    && new Set(saved.order).size === tiles.length && sameSet(saved.order, tiles)
    ? saved.order : startOrder(puzzle, n);
  return { game, order };
}

/**
 * Save puzzle `n`; `today` is the UK date now, kept if the game is over. A
 * finished puzzle stays as it was, whatever an out-of-date page tries to save.
 */
export function saveDay(store, n, game, order, today) {
  if (loadDay(store, n).game.status !== 'playing') return;
  saveGame(store, dayKey(n), { guesses: game.guesses, order }, { over: game.status !== 'playing', ownDay: dayOf(n), today });
}

/** How puzzle `n` stands: 'none' (no such puzzle), 'unplayed', 'playing', 'won' or 'lost'. */
export function dayState(store, n) {
  const day = loadDay(store, n);
  if (!day) return 'none';
  const { status, guesses } = day.game;
  return status === 'playing' && !guesses.length ? 'unplayed' : status;
}

/** The player's statistics on the UK date `today`. */
export function loadStats(store, today) {
  const results = [];
  const todayN = sortedNumber(today);
  for (let n = 1; n <= todayN; n++) {
    const game = loadDay(store, n)?.game;
    if (!game || game.status === 'playing') continue;
    const won = game.status === 'won';
    // After a loss there are MAX_MISTAKES mistakes, which is the last bucket.
    results.push({ n, won, bucket: game.mistakes, onDay: finishDate(store.get(dayKey(n), null)) === dayOf(n) });
  }
  return summarise(results, todayN, DIST);
}

const mistakesText = m => (m === 0 ? 'no mistakes' : m === 1 ? '1 mistake' : `${m} mistakes`);

/** What the homepage card shows for today. */
export function homeStatus(store, today) {
  const n = sortedNumber(today);
  const day = loadDay(store, n);
  if (!day) {
    const label = n < 1 ? `Starts ${longDate(SORTED_LAUNCH)}` : 'Back soon';
    return { state: 'unplayed', label, marks: [] };
  }
  const { game } = day;
  const row = [0, 1, 2, 3].map(i => {
    const g = game.solved[i];
    return g === undefined ? '' : `heat-${game.puzzle.groups[g].level}`;
  });
  if (game.status === 'won') return { state: 'won', label: `Sorted with ${mistakesText(game.mistakes)}`, marks: [row] };
  if (game.status === 'lost') return { state: 'lost', label: `Stumped: ${game.solved.length} of 4 found`, marks: [row] };
  if (game.guesses.length) return { state: 'playing', label: 'In progress', marks: [row] };
  return { state: 'unplayed', label: 'Play today →', marks: [] };
}
