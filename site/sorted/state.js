// Sorted progress: each day's guesses and tile order, the player's stats,
// and the status the homepage shows.

import { puzzleFor, newGame, startOrder, sameSet, MAX_MISTAKES } from './logic.js';
import { SORTED_LAUNCH } from './puzzles.js';
import { markCompleted } from '../shared/streak.js';
import { puzzleNumber, longDate } from '../shared/day.js';

const dayKey = n => `sorted:day:${n}`;
const STATS_KEY = 'sorted:stats';
const DIST = MAX_MISTAKES + 1; // wins with 0..3 mistakes, then losses

const EMPTY_STATS = { played: 0, wins: 0, dist: Array(DIST).fill(0), current: 0, best: 0, lastPuzzle: 0 };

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

export function saveDay(store, n, game, order) {
  store.set(dayKey(n), { guesses: game.guesses, order });
}

export function loadStats(store) {
  const s = store.get(STATS_KEY, null);
  const ok = s && typeof s === 'object' && Array.isArray(s.dist) && s.dist.length === DIST
    && s.dist.every(Number.isFinite)
    && ['played', 'wins', 'current', 'best', 'lastPuzzle'].every(k => Number.isFinite(s[k]));
  return ok ? s : EMPTY_STATS;
}

/** Stats after finishing puzzle `n`. Recording the same puzzle again changes nothing. */
export function recordFinish(stats, n, game) {
  if (stats.lastPuzzle === n) return stats;
  const won = game.status === 'won';
  const dist = [...stats.dist];
  dist[won ? game.mistakes : MAX_MISTAKES]++;
  const current = won ? (stats.lastPuzzle === n - 1 ? stats.current + 1 : 1) : 0;
  return {
    played: stats.played + 1,
    wins: stats.wins + (won ? 1 : 0),
    dist,
    current,
    best: Math.max(stats.best, current),
    lastPuzzle: n,
  };
}

/** Record a finished game: saves the stats and marks today complete. */
export function finish(store, n, game, today) {
  const stats = recordFinish(loadStats(store), n, game);
  store.set(STATS_KEY, stats);
  markCompleted(store, today);
  return stats;
}

/**
 * Load puzzle `n` and, if it is finished but its result was never recorded
 * (the page was left during an animation), record it now. Safe to repeat.
 */
export function settle(store, n, today) {
  const day = loadDay(store, n);
  if (day && day.game.status !== 'playing') finish(store, n, day.game, today);
  return day;
}

/** The win streak to show on puzzle `n`: 0 once a day has been missed. */
export function currentStreak(stats, n) {
  return stats.lastPuzzle >= n - 1 ? stats.current : 0;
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
