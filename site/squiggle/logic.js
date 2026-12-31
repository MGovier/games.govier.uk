// Squiggle rules. Pure functions with no DOM access, so they can be tested
// directly; game.js connects them to the page.
//
// A puzzle is { clue, theme, grid, words }: `grid` is a string for each row
// and each word is [text, cells], with cells numbered from the top left along
// the rows. Every square is in exactly one word, and a word can be traced on
// only one set of squares (tests/squiggle-puzzles.test.mjs checks), so a
// player who spells one has always found the right squares.
//
// A line is a list of cells, each touching the last, diagonals included.

import { schedule } from './schedule.js';
import { count } from '../shared/clock.js';

export const COLUMNS = 6;
export const ROWS = 8;
export const MIN_LENGTH = 4;
export const COLOURS = 4; // the words take turns with these
const EMOJI = ['🟨', '🟧', '🟥', '🟪'];

/** Puzzle `n`, or null if there is none or its month isn't loaded. */
export function puzzleFor(n) {
  return schedule.get(n);
}

/** The letters of a word as they are in the grid: 'MR BLOBBY' is MRBLOBBY, and 'BEYONCÉ' is BEYONCE. */
export const lettersOf = text => text.normalize('NFD').replace(/[^A-Z]/g, '');

/** How long each part of a word is: '2, 6' for 'MR BLOBBY'. */
export const lengths = text => text.split(' ').map(part => lettersOf(part).length).join(', ');

/** What the squares `path` spell. */
export const spell = (puzzle, path) => path.map(c => puzzle.grid[Math.floor(c / COLUMNS)][c % COLUMNS]).join('');

/** Whether squares `a` and `b` touch, at a side or a corner. */
export function touching(a, b) {
  const across = Math.abs((a % COLUMNS) - (b % COLUMNS));
  const down = Math.abs(Math.floor(a / COLUMNS) - Math.floor(b / COLUMNS));
  return Math.max(across, down) === 1;
}

/** 'row 2, column 3', for screen readers. */
export const place = c => `row ${Math.floor(c / COLUMNS) + 1}, column ${(c % COLUMNS) + 1}`;

// ---------- a game ----------

/**
 * A game of `puzzle` from what was saved, ignoring anything that makes no
 * sense. `found` has the words found, in order, by their place in the puzzle;
 * `hinted` has the hints taken for each word, up to 2.
 */
export function newGame(puzzle, saved) {
  const isWord = i => Number.isInteger(i) && i >= 0 && i < puzzle.words.length;
  return {
    puzzle,
    found: Array.isArray(saved?.found) ? [...new Set(saved.found.filter(isWord))] : [],
    hinted: puzzle.words.map((_, i) => ([1, 2].includes(saved?.hinted?.[i]) ? saved.hinted[i] : 0)),
  };
}

export const isDone = game => game.found.length === game.puzzle.words.length;

/** How many hints were taken, from a game or its saved record. */
export const hintsIn = ({ hinted }) => hinted.reduce((a, b) => a + b, 0);

/** The word that square `c` belongs to. */
export const wordAt = (puzzle, c) => puzzle.words.findIndex(([, cells]) => cells.includes(c));

const isFree = (game, c) => !game.found.includes(wordAt(game.puzzle, c));

/** `path` after a drag reaches square `c`: longer, one shorter when going back, or the same. */
export function dragOver(game, path, c) {
  if (c === path.at(-2)) return path.slice(0, -1);
  if (!isFree(game, c) || path.includes(c)) return path;
  return !path.length || touching(path.at(-1), c) ? [...path, c] : path;
}

/**
 * Tap square `c`. Returns the new path, and whether to `submit` it: tapping the
 * last letter again does, and so does completing a word.
 */
export function tap(game, path, c) {
  if (!isFree(game, c)) return { path, submit: false };
  if (c === path.at(-1)) return path.length > 1 ? { path, submit: true } : { path: [], submit: false };
  if (path.includes(c)) return { path: path.slice(0, path.indexOf(c) + 1), submit: false };
  if (path.length && !touching(path.at(-1), c)) return { path: [c], submit: false };
  const longer = [...path, c];
  return { path: longer, submit: matching(game, longer) >= 0 };
}

const reversed = s => [...s].reverse().join('');

/** The word that `path` spells, in either direction, on that word's squares; or -1. */
function matching(game, path) {
  const text = spell(game.puzzle, path);
  return game.puzzle.words.findIndex(([word, cells], i) => !game.found.includes(i) && cells.length === path.length
    && [text, reversed(text)].includes(lettersOf(word)) && path.every(c => cells.includes(c)));
}

/** Whether `path` is part of a longer word not found yet: BLOBBY, in MR BLOBBY. */
function isPart(game, path) {
  const text = spell(game.puzzle, path);
  return game.puzzle.words.some(([word, cells], i) => !game.found.includes(i) && path.every(c => cells.includes(c))
    && [text, reversed(text)].some(t => lettersOf(word).includes(t)));
}

/**
 * Submit the line `path`. Returns the new game and what happened: 'found' or
 * 'won' with the `word`, or 'short', 'part' or 'wrong'. The given game is not
 * changed.
 */
export function submit(game, path) {
  const word = matching(game, path);
  if (word >= 0) {
    const next = { ...game, found: [...game.found, word] };
    return { game: next, event: isDone(next) ? 'won' : 'found', word };
  }
  if (path.length < MIN_LENGTH) return { game, event: 'short', word };
  return { game, event: isPart(game, path) ? 'part' : 'wrong', word };
}

/**
 * Take a hint. The first for a word shows where it starts, and the second all
 * its letters; then it must be found before there are any more. Returns the new
 * game, the `word`, and whether this was a `fresh` hint.
 */
export function hint(game) {
  const left = game.puzzle.words.map((_, i) => i).filter(i => !game.found.includes(i));
  if (!left.length) return { game, word: -1, fresh: false };
  const word = left.find(i => game.hinted[i]) ?? left[0];
  if (game.hinted[word] === 2) return { game, word, fresh: false };
  return { game: { ...game, hinted: game.hinted.map((h, i) => (i === word ? h + 1 : h)) }, word, fresh: true };
}

/** The text that "Copy result" puts on the clipboard: a square for each word in the order found, or a bulb if it took a hint. */
export function shareText(n, game) {
  const { puzzle, found, hinted } = game;
  const hints = hintsIn(game);
  return [
    `Squiggle #${n} · ${puzzle.words.length} words, ${hints ? count(hints, 'hint') : 'no hints'}`,
    `“${puzzle.clue}”`,
    found.map(i => (hinted[i] ? '💡' : EMOJI[i % COLOURS])).join(''),
    'games.govier.uk',
  ].join('\n');
}
