// Mini Crossword progress: each day's letters, time and help used, the player's
// stats, and the status the homepage shows.
//
// Only some months of puzzles are loaded. For the others the calendar and
// stats go by the record alone: one with a finish date is solved.

import { puzzleFor, validGame, isDone } from './logic.js';
import { CROSSWORD_LAUNCH, schedule } from './schedule.js';
import { clock } from '../shared/clock.js';
import { saveGame, finishDate, summarise, statusWithoutPuzzle } from '../shared/game-stats.js';
import { addDays, puzzleNumber, longDate } from '../shared/day.js';

export const dayKey = n => `mini-crossword:day:${n}`;
const dayOf = n => addDays(CROSSWORD_LAUNCH, n - 1);

/** The crossword's number for the UK date `day`. */
export function crosswordNumber(day) {
  return puzzleNumber(day, CROSSWORD_LAUNCH);
}

const whole = x => (Number.isFinite(x) && x > 0 ? Math.floor(x) : 0);
const over = game => isDone(game.puzzle, game.letters);

/** Puzzle `n` as saved, { puzzle, letters, revealed, checks, ms }, or null if there is none or its month isn't loaded. */
export function loadDay(store, n) {
  const puzzle = puzzleFor(n);
  if (!puzzle) return null;
  const saved = store.get(dayKey(n), null);
  return { puzzle, ...validGame(puzzle, saved), checks: whole(saved?.checks), ms: whole(saved?.ms) };
}

/**
 * Save puzzle `n`; `today` is the UK date now, kept if the game is over. A
 * finished puzzle stays as it was, whatever an out-of-date page tries to save.
 */
export function saveDay(store, n, { letters, revealed, checks, ms }, today) {
  const before = loadDay(store, n);
  if (over(before)) return;
  saveGame(store, dayKey(n), { letters, revealed, checks, ms }, {
    over: isDone(before.puzzle, letters), ownDay: dayOf(n), today, stateNow: () => dayState(store, n),
  });
}

/** Puzzle `n`'s { solved, started, helped, ms }: from its game if its month is loaded, or else its record. */
function standing(store, n) {
  const saved = store.get(dayKey(n), null);
  const list = x => (Array.isArray(x) ? x : []);
  const game = loadDay(store, n)
    ?? { letters: list(saved?.letters), revealed: list(saved?.revealed), checks: whole(saved?.checks), ms: whole(saved?.ms) };
  return {
    solved: game.puzzle ? over(game) : finishDate(saved) !== null,
    // Time runs from opening the page, so only letters or help count as a start.
    started: game.letters.some(Boolean) || game.checks > 0,
    helped: game.checks > 0 || game.revealed.length > 0,
    ms: game.ms,
  };
}

/** How puzzle `n` stands: 'none' (no such puzzle), 'unplayed', 'playing' or 'won'. */
export function dayState(store, n) {
  if (!schedule.has(n)) return 'none';
  const { solved, started } = standing(store, n);
  return solved ? 'won' : started ? 'playing' : 'unplayed';
}

/**
 * The player's statistics on the UK date `today`. `quickest` and `average` are
 * times in ms, or null, over the puzzles solved with no help.
 */
export function loadStats(store, today) {
  const results = [];
  const times = [];
  const todayN = crosswordNumber(today);
  for (let n = 1; n <= Math.min(todayN, schedule.count); n++) {
    const { solved, helped, ms } = standing(store, n);
    if (!solved) continue;
    results.push({ n, won: true, bucket: null, onDay: finishDate(store.get(dayKey(n), null)) === dayOf(n) });
    if (!helped) times.push(ms);
  }
  const { played, current, best } = summarise(results, todayN, 0);
  return {
    played, current, best,
    quickest: times.length ? Math.min(...times) : null,
    average: times.length ? times.reduce((a, b) => a + b, 0) / times.length : null,
  };
}

/** What the homepage card shows for today: five squares fill as the grid does. */
export function homeStatus(store, today) {
  const n = crosswordNumber(today);
  if (!schedule.has(n)) {
    const label = n < 1 ? `Starts ${longDate(CROSSWORD_LAUNCH)}` : 'Back soon';
    return { state: 'unplayed', label, marks: [] };
  }
  const state = dayState(store, n);
  const game = loadDay(store, n);
  if (!game) return statusWithoutPuzzle(state, { won: 'Solved' });
  if (state === 'won') return { state, label: `Solved in ${clock(game.ms)}`, marks: [Array(5).fill('correct')] };
  if (state === 'playing') {
    const squares = game.puzzle.solution.filter(s => s !== null).length;
    const filled = Math.floor((game.letters.filter(Boolean).length / squares) * 5);
    return { state, label: 'In progress', marks: [[0, 1, 2, 3, 4].map(i => (i < filled ? 'track' : ''))] };
  }
  return { state, label: 'Play today →', marks: [] };
}
