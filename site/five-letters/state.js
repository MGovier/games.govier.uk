// Five Letters progress: each day's guesses, the player's stats, and the
// status the homepage shows.

import { answerFor, newGame, scoreGuess, LENGTH, MAX_GUESSES } from './logic.js';
import { markCompleted } from '../shared/streak.js';
import { puzzleNumber } from '../shared/day.js';

const dayKey = n => `five-letters:day:${n}`;
const STATS_KEY = 'five-letters:stats';

const EMPTY_STATS = { played: 0, wins: 0, dist: [0, 0, 0, 0, 0, 0], current: 0, best: 0, lastPuzzle: 0 };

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

export function saveDay(store, n, game) {
  store.set(dayKey(n), { guesses: game.guesses });
}

export function loadStats(store) {
  const s = store.get(STATS_KEY, null);
  const ok = s && typeof s === 'object' && Array.isArray(s.dist) && s.dist.length === MAX_GUESSES
    && s.dist.every(Number.isFinite)
    && ['played', 'wins', 'current', 'best', 'lastPuzzle'].every(k => Number.isFinite(s[k]));
  return ok ? s : EMPTY_STATS;
}

/** Stats after finishing puzzle `n`. Recording the same puzzle again changes nothing. */
export function recordFinish(stats, n, game) {
  if (stats.lastPuzzle === n) return stats;
  const won = game.status === 'won';
  const dist = [...stats.dist];
  if (won) dist[game.guesses.length - 1]++;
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
 * (the page was left during the reveal), record it now. Safe to repeat.
 */
export function settle(store, n, today) {
  const game = loadDay(store, n);
  if (game.status !== 'playing') finish(store, n, game, today);
  return game;
}

/** The win streak to show on puzzle `n`: 0 once a day has been missed. */
export function currentStreak(stats, n) {
  return stats.lastPuzzle >= n - 1 ? stats.current : 0;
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
