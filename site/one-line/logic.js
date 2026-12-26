// One Line rules: draw one line from 1 through every square, passing the
// numbers in order. A path is the list of squares visited, starting at 1. Some
// puzzles have bridges: squares the line goes straight over twice, once along
// the row and once along the column, so they are in a finished path twice.
// Everything here is pure, and no function changes the path it is given.

import { clock, count } from '../shared/clock.js';
import { PUZZLES } from './puzzles.js';

export const LEVEL_NAMES = ['Easy', 'Medium', 'Hard'];

const DIGITS = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const cells = text => [...text].map(c => DIGITS.indexOf(c));
/** Squares as puzzles.js writes them, one character for each. */
export const textOf = list => list.map(c => DIGITS[c]).join('');

/** Puzzle `n` as { level, size, dots, bridges, path }, or null if there is none. The grid is `size` squares each way. */
export function puzzleFor(n) {
  const p = Number.isInteger(n) ? PUZZLES[n - 1] : undefined;
  return p ? { level: p.level, size: p.size ?? 6, dots: cells(p.dots), bridges: cells(p.bridges ?? ''), path: cells(p.path) } : null;
}

const row = (size, c) => Math.floor(c / size);
const col = (size, c) => c % size;

/** 'row 2, column 5', for screen readers. */
export const place = ({ size }, c) => `row ${row(size, c) + 1}, column ${col(size, c) + 1}`;

export const start = puzzle => [puzzle.dots[0]];

/** How many steps a finished path has: one for each square, and another for each bridge. */
export const lengthOf = puzzle => puzzle.size ** 2 + puzzle.bridges.length;
export const isDone = (puzzle, path) => path.length === lengthOf(puzzle);

/** How many of the numbers the path has reached. */
export const reached = (puzzle, path) => puzzle.dots.filter(d => path.includes(d)).length;

const beside = (size, a, b) => Math.abs(row(size, a) - row(size, b)) + Math.abs(col(size, a) - col(size, b)) === 1;

/** Whether the path's step `i`, onto a bridge, goes along the row. */
export const alongRow = ({ size }, path, i) => row(size, path[i]) === row(size, path[i - 1]);

/** Whether `cell` is a bridge crossed once, and the path's end is in line to cross it the other way. */
function canCross(puzzle, path, cell) {
  if (!puzzle.bridges.includes(cell)) return false;
  const i = path.indexOf(cell);
  return path.lastIndexOf(cell) === i && alongRow(puzzle, path, i) !== alongRow(puzzle, [path.at(-1), cell], 1);
}

/** Why the path can't go on to `cell`, or '' if it can. */
export function blocked(puzzle, path, cell) {
  const next = reached(puzzle, path);
  const number = puzzle.dots.indexOf(cell);
  const head = path.at(-1);
  if (!beside(puzzle.size, head, cell)) return 'Too far away';
  if (puzzle.bridges.includes(head) && cell - head !== head - path.at(-2)) return 'Go straight over the bridge';
  if (path.includes(cell) && !canCross(puzzle, path, cell)) return 'The line can’t cross itself';
  if (next === puzzle.dots.length) return 'Some squares are left. Rewind a little';
  if (number >= 0 && number !== next) return `Go to ${next + 1} first`;
  return '';
}

/** The path cut back to end at `cell`, the last time it was there, or the same path if it isn't on it. */
export function rewindTo(path, cell) {
  const i = path.lastIndexOf(cell);
  return i < 0 || i === path.length - 1 ? path : path.slice(0, i + 1);
}

/** Try to go on to `cell`: the path after, and why it couldn't, if so. */
export function extend(puzzle, path, cell) {
  const why = blocked(puzzle, path, cell);
  return { path: why ? path : [...path, cell], why };
}

/** The path after a finger drawing the line moves over `cell`. */
export function dragOver(puzzle, path, cell) {
  const { size } = puzzle;
  const head = path.at(-1);
  if (cell === head || isDone(puzzle, path)) return { path, why: '' };
  // Going back over the last squares rubs them out. Older ones are left
  // alone, so brushing against the line doesn't undo half of it.
  if (path.slice(-3).includes(cell)) return { path: rewindTo(path, cell), why: '' };
  if (beside(size, head, cell)) return extend(puzzle, path, cell);
  // A diagonal move goes round by whichever corner is open.
  const dr = row(size, cell) - row(size, head);
  const dc = col(size, cell) - col(size, head);
  if (Math.abs(dr) === 1 && Math.abs(dc) === 1) {
    for (const via of [head + dc, head + dr * size]) {
      const first = extend(puzzle, path, via);
      const second = first.why ? first : extend(puzzle, first.path, cell);
      if (!second.why) return second;
    }
  }
  return { path, why: '' };
}

/** The path after a tap on `cell`: back to it, or straight on towards it. */
export function tap(puzzle, path, cell) {
  if (isDone(puzzle, path)) return { path, why: '' };
  if (path.includes(cell)) {
    // A bridge crossed one way can be tapped to go on over it the other way.
    const over = path.at(-1) !== cell && canCross(puzzle, path, cell) ? straightTo(puzzle, path, cell) : null;
    return over && !over.why ? over : { path: rewindTo(path, cell), why: '' };
  }
  return straightTo(puzzle, path, cell);
}

function straightTo(puzzle, path, cell) {
  const { size } = puzzle;
  const head = path.at(-1);
  const dr = row(size, cell) - row(size, head);
  const dc = col(size, cell) - col(size, head);
  if (dr && dc) return { path, why: 'Tap in line with the end' };
  const step = dr ? Math.sign(dr) * size : Math.sign(dc);
  let result = { path, why: '' };
  for (let c = head; c !== cell && !result.why;) {
    c += step;
    result = extend(puzzle, result.path, c);
  }
  return result;
}

const MOVES = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };

/** The path after an arrow key or Backspace, or null for any other key. */
export function press(puzzle, path, key) {
  const same = { path, why: '' };
  if (key !== 'Backspace' && !Object.hasOwn(MOVES, key)) return null;
  if (isDone(puzzle, path)) return same;
  const back = path.at(-2);
  if (key === 'Backspace') return back === undefined ? same : { path: rewindTo(path, back), why: '' };
  const { size } = puzzle;
  const [dr, dc] = MOVES[key];
  const r = row(size, path.at(-1)) + dr;
  const c = col(size, path.at(-1)) + dc;
  if (r < 0 || c < 0 || r >= size || c >= size) return same;
  const cell = r * size + c;
  return cell === back ? { path: rewindTo(path, cell), why: '' } : extend(puzzle, path, cell);
}

/** A hint: go back to the last right square, or on by one if all is right. */
export function hint(puzzle, path) {
  let right = 0;
  while (right < path.length && path[right] === puzzle.path[right]) right++;
  const wrong = right < path.length;
  return { path: puzzle.path.slice(0, wrong ? right : right + 1), wrong };
}

/** Whether `after` lost any of `before`: a rewind. */
export const isRewind = (before, after) => before.some((c, i) => after[i] !== c);

/** The longest valid start of a saved path. */
export function validPath(puzzle, saved) {
  let path = start(puzzle);
  if (!Array.isArray(saved) || saved[0] !== path[0]) return path;
  for (const cell of saved.slice(1)) {
    const next = Number.isInteger(cell) && cell >= 0 && cell < puzzle.size ** 2 ? extend(puzzle, path, cell) : { why: 'bad' };
    if (next.why) break;
    path = next.path;
  }
  return path;
}

/** The text that "Copy result" puts on the clipboard. */
export function shareText(n, { puzzle, ms, rewinds, hints }) {
  return [
    `One Line #${n} · ${LEVEL_NAMES[puzzle.level - 1]}${puzzle.bridges.length ? ' · 🌉 Bridges' : ''}`,
    `⏱️ ${clock(ms)} · ${count(rewinds, 'rewind')} · ${count(hints, 'hint')}`,
    'games.govier.uk',
  ].join('\n');
}
