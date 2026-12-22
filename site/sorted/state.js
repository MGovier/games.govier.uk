// Sorted progress: each day's guesses and tile order, the player's stats,
// and the status the homepage shows.
//
// Only some months of puzzles are loaded, so each record also says how its
// game stands: the calendar and stats go by that for the other months.

import { puzzleFor, newGame, startOrder, sameSet, MAX_MISTAKES } from './logic.js';
import { SORTED_LAUNCH, schedule } from './schedule.js';
import { saveGame, finishDate, summarise, statusWithoutPuzzle } from '../shared/game-stats.js';
import { addDays, puzzleNumber, longDate } from '../shared/day.js';

export const dayKey = n => `sorted:day:${n}`;
const dayOf = n => addDays(SORTED_LAUNCH, n - 1);
const DIST = MAX_MISTAKES + 1; // wins with 0..3 mistakes, then losses

/** Sorted's puzzle number for the UK date `day`. */
export function sortedNumber(day) {
  return puzzleNumber(day, SORTED_LAUNCH);
}

const isTiles = g => Array.isArray(g) && g.every(t => typeof t === 'string');

/** Puzzle `n` as saved, { game, order }, or null if there is none or its month isn't loaded. */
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
  saveGame(store, dayKey(n), { guesses: game.guesses, order, ...outcome(game) }, { over: game.status !== 'playing', ownDay: dayOf(n), today, stateNow: () => dayState(store, n) });
}

const outcome = ({ status, mistakes }) => ({ status, mistakes });
const isOutcome = r => ['playing', 'won', 'lost'].includes(r?.status)
  && Number.isInteger(r.mistakes) && r.mistakes >= 0 && r.mistakes <= MAX_MISTAKES;

/** Puzzle `n`'s { status, mistakes, started }: from its game if its month is loaded, or else its record. */
function standing(store, n) {
  const day = loadDay(store, n);
  if (day) return { ...outcome(day.game), started: day.game.guesses.length > 0 };
  const saved = store.get(dayKey(n), null);
  const started = Array.isArray(saved?.guesses) && saved.guesses.length > 0;
  return isOutcome(saved) ? { ...outcome(saved), started } : { status: 'playing', mistakes: 0, started };
}

/**
 * Records saved before they said how the game stood need its puzzle to tell.
 * Load the months of any up to the UK date `today` and add it, just once. A
 * month that can't be loaded is left for next time.
 */
export async function fillInOutcomes(store, today) {
  const old = n => {
    const saved = store.get(dayKey(n), null);
    return Array.isArray(saved?.guesses) && !isOutcome(saved) ? saved : null;
  };
  for (let n = Math.min(sortedNumber(today), schedule.count); n >= 1; n--) {
    if (!old(n)) continue;
    try {
      await schedule.load(schedule.monthOf(n));
    } catch {
      continue;
    }
    // Read it again: another tab may have saved while the month was loading.
    const saved = old(n);
    const day = saved && loadDay(store, n);
    if (day) store.set(dayKey(n), { ...saved, ...outcome(day.game) });
  }
}

/** How puzzle `n` stands: 'none' (no such puzzle), 'unplayed', 'playing', 'won' or 'lost'. */
export function dayState(store, n) {
  if (!schedule.has(n)) return 'none';
  const { status, started } = standing(store, n);
  return status === 'playing' && !started ? 'unplayed' : status;
}

/** The player's statistics on the UK date `today`. */
export function loadStats(store, today) {
  const results = [];
  const todayN = sortedNumber(today);
  for (let n = 1; n <= Math.min(todayN, schedule.count); n++) {
    const { status, mistakes } = standing(store, n);
    if (status === 'playing') continue;
    const won = status === 'won';
    // After a loss there are MAX_MISTAKES mistakes, which is the last bucket.
    results.push({ n, won, bucket: mistakes, onDay: finishDate(store.get(dayKey(n), null)) === dayOf(n) });
  }
  return summarise(results, todayN, DIST);
}

const mistakesText = m => (m === 0 ? 'no mistakes' : m === 1 ? '1 mistake' : `${m} mistakes`);

/** What the homepage card shows for today. */
export function homeStatus(store, today) {
  const n = sortedNumber(today);
  if (!schedule.has(n)) {
    const label = n < 1 ? `Starts ${longDate(SORTED_LAUNCH)}` : 'Back soon';
    return { state: 'unplayed', label, marks: [] };
  }
  const day = loadDay(store, n);
  if (!day) return statusWithoutPuzzle(dayState(store, n), { won: 'Sorted', lost: 'Stumped' });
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
