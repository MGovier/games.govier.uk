// Reads themes.txt, and finds where words can be traced in a grid.

import { readFileSync } from 'node:fs';
import { COLUMNS, ROWS, touching } from '../../site/squiggle/logic.js';

export const CELLS = COLUMNS * ROWS;

/** For each square, the squares that touch it. */
export const NEIGHBOURS = Array.from({ length: CELLS }, (_, a) => Array.from({ length: CELLS }, (_, b) => b).filter(b => touching(a, b)));

/** Every theme in the file, as { clue, theme, words }, in the order they are played. */
export function readThemes(path = new URL('./themes.txt', import.meta.url)) {
  return readFileSync(path, 'utf8').split('\n').filter(line => line.trim() && !line.startsWith('#')).map(line => {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length !== 3) throw new Error(`Not "clue | theme | words": ${line}`);
    return { clue: parts[0], theme: parts[1], words: parts[2].split(',').map(s => s.trim()) };
  });
}

/** Every way to trace `word` in `letters`, the whole grid as a string, as lists of cells. */
export function traces(letters, word) {
  const found = [];
  const go = path => {
    if (path.length === word.length) return found.push(path);
    for (const c of NEIGHBOURS[path.at(-1)]) {
      if (letters[c] === word[path.length] && !path.includes(c)) go([...path, c]);
    }
  };
  for (let c = 0; c < CELLS; c++) if (letters[c] === word[0]) go([c]);
  return found;
}

/** How many times the line `path` changes direction. */
export const bends = path => path.slice(2).filter((c, i) => c - path[i + 1] !== path[i + 1] - path[i]).length;

/** The diagonals of `path`, each as the 2 by 2 block it is in: two lines cross if they share one. */
export const diagonals = path => path.slice(1).flatMap((c, i) => {
  const [a, b] = [Math.min(path[i], c), Math.max(path[i], c)];
  if (b - a === COLUMNS + 1) return [a];
  if (b - a === COLUMNS - 1) return [a - 1];
  return [];
});
