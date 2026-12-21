// One Line rules: draw one line from 1 through every square, passing the
// numbers in order. A path is the list of squares visited, starting at 1.
// Everything here is pure, and no function changes the path it is given.

import { PUZZLES } from './puzzles.js';

export const SIZE = 6;
export const CELLS = SIZE * SIZE;
export const LEVEL_NAMES = ['Easy', 'Medium', 'Hard'];

const cells = text => [...text].map(c => parseInt(c, 36));

/** Puzzle `n` as { level, dots, path }, or null if there is none. */
export function puzzleFor(n) {
  const p = Number.isInteger(n) ? PUZZLES[n - 1] : undefined;
  return p ? { level: p.level, dots: cells(p.dots), path: cells(p.path) } : null;
}

const row = c => Math.floor(c / SIZE);
const col = c => c % SIZE;

/** 'row 2, column 5', for screen readers. */
export const place = c => `row ${row(c) + 1}, column ${col(c) + 1}`;

export const start = puzzle => [puzzle.dots[0]];
export const isDone = path => path.length === CELLS;

/** How many of the numbers the path has reached. */
export const reached = (puzzle, path) => puzzle.dots.filter(d => path.includes(d)).length;

const beside = (a, b) => Math.abs(row(a) - row(b)) + Math.abs(col(a) - col(b)) === 1;

/** Why the path can't go on to `cell`, or '' if it can. */
export function blocked(puzzle, path, cell) {
  const next = reached(puzzle, path);
  const number = puzzle.dots.indexOf(cell);
  if (!beside(path.at(-1), cell)) return 'Too far away';
  if (path.includes(cell)) return 'The line can’t cross itself';
  if (next === puzzle.dots.length) return 'Some squares are left. Rewind a little';
  if (number >= 0 && number !== next) return `Go to ${next + 1} first`;
  return '';
}

/** The path cut back to end at `cell`, or the same path if it isn't on it. */
export function rewindTo(path, cell) {
  const i = path.indexOf(cell);
  return i < 0 || i === path.length - 1 ? path : path.slice(0, i + 1);
}

/** Try to go on to `cell`: the path after, and why it couldn't, if so. */
export function extend(puzzle, path, cell) {
  const why = blocked(puzzle, path, cell);
  return { path: why ? path : [...path, cell], why };
}

/** The path after a finger drawing the line moves over `cell`. */
export function dragOver(puzzle, path, cell) {
  const head = path.at(-1);
  if (cell === head || isDone(path)) return { path, why: '' };
  // Going back over the last squares rubs them out. Older ones are left
  // alone, so brushing against the line doesn't undo half of it.
  if (path.slice(-3).includes(cell)) return { path: rewindTo(path, cell), why: '' };
  if (beside(head, cell)) return extend(puzzle, path, cell);
  // A diagonal move goes round by whichever corner is open.
  const dr = row(cell) - row(head);
  const dc = col(cell) - col(head);
  if (Math.abs(dr) === 1 && Math.abs(dc) === 1) {
    for (const via of [head + dc, head + dr * SIZE]) {
      const first = extend(puzzle, path, via);
      const second = first.why ? first : extend(puzzle, first.path, cell);
      if (!second.why) return second;
    }
  }
  return { path, why: '' };
}

/** The path after a tap on `cell`: back to it, or straight on towards it. */
export function tap(puzzle, path, cell) {
  if (isDone(path)) return { path, why: '' };
  if (path.includes(cell)) return { path: rewindTo(path, cell), why: '' };
  const head = path.at(-1);
  const dr = row(cell) - row(head);
  const dc = col(cell) - col(head);
  if (dr && dc) return { path, why: 'Tap in line with the end' };
  const step = dr ? Math.sign(dr) * SIZE : Math.sign(dc);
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
  if (isDone(path)) return same;
  const back = path.at(-2);
  if (key === 'Backspace') return back === undefined ? same : { path: rewindTo(path, back), why: '' };
  const [dr, dc] = MOVES[key];
  const r = row(path.at(-1)) + dr;
  const c = col(path.at(-1)) + dc;
  if (r < 0 || c < 0 || r >= SIZE || c >= SIZE) return same;
  const cell = r * SIZE + c;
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
    const next = Number.isInteger(cell) && cell >= 0 && cell < CELLS ? extend(puzzle, path, cell) : { why: 'bad' };
    if (next.why) break;
    path = next.path;
  }
  return path;
}

/** '1:05' for 65000 ms. */
export function clock(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export const count = (k, word) => `${k || 'no'} ${word}${k === 1 ? '' : 's'}`;

/** The text that "Copy result" puts on the clipboard. */
export function shareText(n, { puzzle, ms, rewinds, hints }) {
  return [
    `One Line #${n} · ${LEVEL_NAMES[puzzle.level - 1]}`,
    `⏱️ ${clock(ms)} · ${count(rewinds, 'rewind')} · ${count(hints, 'hint')}`,
    'games.govier.uk',
  ].join('\n');
}
