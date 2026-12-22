// Mini Crossword rules: the grid's words and numbers, moving around it, typing,
// checking and revealing. Nothing here touches the page or storage.
//
// Grids are square: five by five up to #10, and six by six since.
//
// A game is { letters, revealed }: `letters` has an entry for each square, row
// by row, each a capital or ''. `revealed` lists the squares the player asked to see, which
// can no longer change. A cursor is { cell, dir }, with dir 'across' or 'down'.

import { schedule } from './schedule.js';
import { clock, count } from '../shared/clock.js';

const other = dir => (dir === 'across' ? 'down' : 'across');

/**
 * A puzzle ready to play: `size` (squares along a side), `solution` (the
 * letters, row by row, null for a black square), `numbers` (the number in each square, or 0) and `entries`, across then down,
 * each { dir, number, cells, answer, clue }.
 */
export function readPuzzle({ grid, across, down }) {
  const size = grid.length;
  const solution = [...grid.join('')].map(ch => (ch === '#' ? null : ch));
  const numbers = Array(solution.length).fill(0);
  const entries = { across: [], down: [] };
  const open = (r, c) => r >= 0 && c >= 0 && r < size && c < size && solution[r * size + c] !== null;
  let number = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!open(r, c)) continue;
      const starts = { across: !open(r, c - 1) && open(r, c + 1), down: !open(r - 1, c) && open(r + 1, c) };
      if (!starts.across && !starts.down) continue;
      numbers[r * size + c] = ++number;
      for (const dir of ['across', 'down']) {
        if (!starts[dir]) continue;
        const cells = [];
        const [dr, dc] = dir === 'across' ? [0, 1] : [1, 0];
        for (let i = 0; open(r + i * dr, c + i * dc); i++) cells.push((r + i * dr) * size + c + i * dc);
        const [answer, clue] = { across, down }[dir][entries[dir].length] ?? [];
        entries[dir].push({ dir, number, cells, answer, clue });
      }
    }
  }
  return { size, solution, numbers, entries: [...entries.across, ...entries.down] };
}

/** Puzzle `n`, or null if there is none or its month isn't loaded. */
export function puzzleFor(n) {
  const p = schedule.get(n);
  return p ? readPuzzle(p) : null;
}

export const newLetters = puzzle => Array(puzzle.solution.length).fill('');

export const isFull = (puzzle, letters) => puzzle.solution.every((s, i) => s === null || letters[i]);
export const isDone = (puzzle, letters) => puzzle.solution.every((s, i) => s === null || letters[i] === s);

/** The filled-in squares that are wrong. */
export const wrongCells = (puzzle, letters) => puzzle.solution.flatMap((s, i) => (letters[i] && letters[i] !== s ? [i] : []));

/** The word under the cursor. */
export function entryAt(puzzle, { cell, dir }) {
  return puzzle.entries.find(e => e.dir === dir && e.cells.includes(cell));
}

const startOf = (entry, letters) => ({ cell: entry.cells.find(c => !letters[c]) ?? entry.cells[0], dir: entry.dir });

/** Where to begin, or carry on: the first word that isn't full. */
export function firstCursor(puzzle, letters) {
  return startOf(puzzle.entries.find(e => e.cells.some(c => !letters[c])) ?? puzzle.entries[0], letters);
}

/** The cursor after choosing `entry`: its first empty square. */
export const chooseEntry = (entry, letters) => startOf(entry, letters);

/** The cursor after tapping `cell`: tapping the same square again turns the corner. */
export function tapCell(puzzle, cursor, cell) {
  if (puzzle.solution[cell] == null) return cursor;
  return { cell, dir: cell === cursor.cell ? other(cursor.dir) : cursor.dir };
}

/** The next word (`by` 1) or the one before (-1), going round from the last to the first. */
export function stepEntry(puzzle, letters, cursor, by) {
  const { entries } = puzzle;
  const i = entries.indexOf(entryAt(puzzle, cursor));
  return startOf(entries[(i + by + entries.length) % entries.length], letters);
}

const ARROWS = { ArrowLeft: ['across', 0, -1], ArrowRight: ['across', 0, 1], ArrowUp: ['down', -1, 0], ArrowDown: ['down', 1, 0] };

/** The cursor after an arrow key: it turns first, then moves, stepping over black squares. */
export function arrow(puzzle, cursor, key) {
  const { size, solution } = puzzle;
  const [dir, dr, dc] = ARROWS[key];
  if (dir !== cursor.dir) return { ...cursor, dir };
  let r = Math.floor(cursor.cell / size) + dr;
  let c = (cursor.cell % size) + dc;
  for (; r >= 0 && c >= 0 && r < size && c < size; r += dr, c += dc) {
    if (solution[r * size + c] !== null) return { cell: r * size + c, dir };
  }
  return cursor;
}

export const isArrow = key => Object.hasOwn(ARROWS, key);

/**
 * Type `letter` at the cursor. The cursor goes to the word's next empty square;
 * at the end of a full word it goes to the next word with a gap.
 */
export function type(puzzle, { letters, revealed }, cursor, letter) {
  const next = [...letters];
  if (!revealed.includes(cursor.cell)) next[cursor.cell] = letter.toUpperCase();
  const entry = entryAt(puzzle, cursor);
  const after = entry.cells.slice(entry.cells.indexOf(cursor.cell) + 1);
  // Typing over a full word goes square by square, so it can be corrected.
  const wasFull = entry.cells.every(c => letters[c]);
  const cell = wasFull ? after[0] : after.find(c => !next[c]) ?? entry.cells.find(c => !next[c]);
  if (cell !== undefined) return { letters: next, cursor: { ...cursor, cell } };
  if (isFull(puzzle, next)) return { letters: next, cursor };
  let on = cursor;
  do on = stepEntry(puzzle, next, on, 1); while (next[on.cell]);
  return { letters: next, cursor: on };
}

/** Rub out the letter at the cursor or, if it's empty, the one before it in the word. */
export function rubOut(puzzle, { letters, revealed }, cursor) {
  const { cells } = entryAt(puzzle, cursor);
  const at = cells.indexOf(cursor.cell);
  const here = letters[cursor.cell] && !revealed.includes(cursor.cell);
  const cell = here ? cursor.cell : cells[Math.max(0, at - 1)];
  const next = [...letters];
  if (!revealed.includes(cell)) next[cell] = '';
  return { letters: next, cursor: { ...cursor, cell } };
}

/** Fill in the right letter at the cursor for good. The cursor moves on as if it had been typed. */
export function reveal(puzzle, { letters, revealed }, cursor) {
  const { cell } = cursor;
  if (revealed.includes(cell)) return { letters, revealed, cursor };
  return { ...type(puzzle, { letters, revealed }, cursor, puzzle.solution[cell]), revealed: [...revealed, cell] };
}

/** Saved letters and revealed squares, with anything that can't be right for this puzzle dropped. */
export function validGame(puzzle, saved) {
  const revealed = Array.isArray(saved?.revealed)
    ? [...new Set(saved.revealed)].filter(c => Number.isInteger(c) && puzzle.solution[c] != null) : [];
  const letters = puzzle.solution.map((s, i) => {
    if (s === null) return '';
    if (revealed.includes(i)) return s;
    const ch = Array.isArray(saved?.letters) ? saved.letters[i] : '';
    return typeof ch === 'string' && /^[A-Z]$/.test(ch) ? ch : '';
  });
  return { letters, revealed };
}

/** 'no checks, 1 letter revealed' */
export const helpText = (checks, reveals) => `${count(checks, 'check')}, ${count(reveals, 'letter')} revealed`;

/** The text that "Copy result" puts on the clipboard. */
export function shareText(n, { ms, checks, revealed }) {
  const help = checks || revealed.length ? helpText(checks, revealed.length) : 'no help';
  return [`Mini Crossword #${n}`, `⏱️ ${clock(ms)} · ${help}`, 'games.govier.uk'].join('\n');
}
