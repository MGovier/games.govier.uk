// Sorted rules. Pure functions with no DOM access, so they can be tested
// directly; game.js connects them to the page.
//
// A game is worked out from its guesses (each a set of four tiles), so a
// saved game can never disagree with the puzzle.

import { PUZZLES } from './puzzles.js';

export const MAX_MISTAKES = 4;
export const LEVEL_NAMES = ['mild', 'warm', 'hot', 'devious'];
export const EMOJI = ['🟨', '🟧', '🟥', '🟪'];
export const WIN_MESSAGES = ['Flawless!', 'Brilliant!', 'Nicely done!', 'Phew!'];

/** Puzzle `n`, or null before launch or once the schedule runs out. */
export function puzzleFor(n) {
  return Number.isInteger(n) && n >= 1 && n <= PUZZLES.length ? PUZZLES[n - 1] : null;
}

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

/** `tiles` in a new random order (Fisher–Yates). */
export function shuffled(tiles, rand = Math.random) {
  const out = [...tiles];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Whether `a` and `b` hold the same tiles, in any order. */
export function sameSet(a, b) {
  return a.length === b.length && a.every(t => b.includes(t));
}

/** The index of the group `tile` belongs to, or -1. */
export function groupOf(puzzle, tile) {
  return puzzle.groups.findIndex(g => g.tiles.includes(tile));
}

/** The starting order for puzzle `n`: the same every time, no group in a row. */
export function startOrder(puzzle, n) {
  const rand = seeded(n * 2654435761);
  const tiles = puzzle.groups.flatMap(g => g.tiles);
  for (;;) {
    const order = shuffled(tiles, rand);
    const rows = [0, 4, 8, 12].map(r => order.slice(r, r + 4));
    if (!rows.some(row => puzzle.groups.some(g => sameSet(row, g.tiles)))) return order;
  }
}

/** The most tiles of `tiles` that share one group. */
function bestMatch(puzzle, tiles) {
  const counts = [0, 0, 0, 0];
  for (const t of tiles) counts[groupOf(puzzle, t)]++;
  const most = Math.max(...counts);
  return { most, group: counts.indexOf(most) };
}

function apply(game, tiles) {
  const { most, group } = bestMatch(game.puzzle, tiles);
  const guesses = [...game.guesses, [...tiles]];
  if (most === 4) {
    const solved = [...game.solved, group];
    const status = solved.length === 4 ? 'won' : 'playing';
    return { game: { ...game, guesses, solved, status }, event: status === 'won' ? 'won' : 'solved' };
  }
  const mistakes = game.mistakes + 1;
  const status = mistakes >= MAX_MISTAKES ? 'lost' : 'playing';
  const event = status === 'lost' ? 'lost' : most === 3 ? 'one-away' : 'wrong';
  return { game: { ...game, guesses, mistakes, status }, event };
}

/** The tiles not yet in a solved group, in puzzle order. */
export function remaining(game) {
  const done = new Set(game.solved);
  return game.puzzle.groups.flatMap((g, i) => (done.has(i) ? [] : g.tiles));
}

function valid(game, tiles) {
  if (!Array.isArray(tiles) || tiles.length !== 4 || new Set(tiles).size !== 4) return false;
  const left = remaining(game);
  return tiles.every(t => left.includes(t));
}

/**
 * Submit four tiles. Returns the new game and what happened: 'solved',
 * 'one-away', 'wrong', 'repeat', 'won' or 'lost'; null if the game is over or
 * the tiles aren't four different unsolved tiles. The given game is not
 * changed.
 */
export function submit(game, tiles) {
  if (game.status !== 'playing' || !valid(game, tiles)) return { game, event: null };
  if (game.guesses.some(g => sameSet(g, tiles))) return { game, event: 'repeat' };
  return apply(game, tiles);
}

/** A game of `puzzle`, replaying saved `guesses`. */
export function newGame(puzzle, guesses = []) {
  let game = { puzzle, guesses: [], solved: [], mistakes: 0, status: 'playing' };
  for (const g of guesses) {
    const r = submit(game, g);
    if (r.event === null || r.event === 'repeat') break;
    game = r.game;
  }
  return game;
}

/** `selection` with `tile` added or removed; at most four are selected. */
export function toggle(selection, tile) {
  if (selection.includes(tile)) return selection.filter(t => t !== tile);
  return selection.length >= 4 ? selection : [...selection, tile];
}

/** The text that "Copy result" puts on the clipboard. */
export function shareText(n, game) {
  const m = game.mistakes;
  const score = game.status === 'lost' ? 'Stumped'
    : m === 0 ? 'no mistakes' : m === 1 ? '1 mistake' : `${m} mistakes`;
  const rows = game.guesses.map(g => g.map(t => EMOJI[game.puzzle.groups[groupOf(game.puzzle, t)].level - 1]).join(''));
  return [`Sorted #${n} · ${score}`, ...rows, 'games.govier.uk'].join('\n');
}
