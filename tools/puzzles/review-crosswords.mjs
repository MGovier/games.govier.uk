// Prints crosswords as a readable list for review: date, grid and clues with
// their answers, then the answers used most.
//
//   node tools/puzzles/review-crosswords.mjs [from] [to]      (make crosswords FROM=1 TO=97)

import { pathToFileURL } from 'node:url';
import { crosswords } from './lists.mjs';
import { CROSSWORD_LAUNCH } from '../../site/mini-crossword/schedule.js';
import { readPuzzle } from '../../site/mini-crossword/logic.js';
import { addDays, longDate } from '../../site/shared/day.js';

/** Puzzle `n`, played on `day`, as text. */
export function formatCrossword(puzzle, n, day) {
  const { entries } = readPuzzle(puzzle);
  const list = dir => entries.filter(e => e.dir === dir).map(e => `    ${e.number}. ${e.clue} — ${e.answer}`);
  return [
    `#${n} · ${longDate(day)} ${day.slice(0, 4)}`,
    ...puzzle.grid.map(row => `    ${[...row.replaceAll('#', '·')].join(' ')}`),
    '  Across', ...list('across'), '  Down', ...list('down'),
  ].join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const PUZZLES = await crosswords();
  const from = Math.max(1, Number(process.argv[2]) || 1);
  const to = Math.min(PUZZLES.length, Number(process.argv[3]) || PUZZLES.length);
  const uses = new Map();
  for (let n = from; n <= to; n++) {
    console.log(`${formatCrossword(PUZZLES[n - 1], n, addDays(CROSSWORD_LAUNCH, n - 1))}\n`);
    for (const [answer] of [...PUZZLES[n - 1].across, ...PUZZLES[n - 1].down]) uses.set(answer, [...(uses.get(answer) ?? []), n]);
  }
  const most = [...uses].filter(([, ns]) => ns.length > 2).map(([answer, ns]) => `${answer} (${ns.join(', ')})`);
  console.log(`${uses.size} different answers. Used three times or more: ${most.join(', ') || 'none'}.`);
  console.log(`The last puzzle in the list is played on ${longDate(addDays(CROSSWORD_LAUNCH, PUZZLES.length - 1))}.`);
}
