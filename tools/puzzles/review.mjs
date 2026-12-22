// Prints Sorted puzzles as a readable list for review: date, groups and the
// notes on red herrings, then how the fields are spread across the list.
//
//   node tools/puzzles/review.mjs [from] [to]      (make puzzles FROM=1 TO=90)

import { pathToFileURL } from 'node:url';
import { FIELDS, sortedPuzzles } from './lists.mjs';
import { SORTED_LAUNCH } from '../../site/sorted/schedule.js';
import { EMOJI, LEVEL_NAMES } from '../../site/sorted/logic.js';
import { addDays } from '../../site/shared/day.js';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
});

const longDay = day => dateFormat.format(new Date(`${day}T00:00:00Z`)).replace(',', '');

/** Puzzle `n`, played on `day`, as text. */
export function formatPuzzle(puzzle, n, day) {
  const lines = [`#${n} · ${longDay(day)}`];
  for (const g of puzzle.groups) {
    const level = `${EMOJI[g.level - 1]} ${LEVEL_NAMES[g.level - 1]}`.padEnd(11);
    lines.push(`  ${level} ${g.field.padEnd(9)} ${g.theme}: ${g.tiles.join(' · ')}`);
  }
  lines.push(`  Notes: ${puzzle.notes}`);
  return lines.join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const PUZZLES = await sortedPuzzles();
  const from = Math.max(1, Number(process.argv[2]) || 1);
  const to = Math.min(PUZZLES.length, Number(process.argv[3]) || PUZZLES.length);
  for (let n = from; n <= to; n++) {
    console.log(formatPuzzle(PUZZLES[n - 1], n, addDays(SORTED_LAUNCH, n - 1)));
    console.log();
  }
  const counts = Object.fromEntries(FIELDS.map(f => [f, 0]));
  for (const p of PUZZLES.slice(from - 1, to)) for (const g of p.groups) counts[g.field]++;
  console.log(`Groups per field (#${from}–#${to}): ${FIELDS.map(f => `${f} ${counts[f]}`).join(', ')}`);
  console.log(`The last puzzle in the list is played on ${longDay(addDays(SORTED_LAUNCH, PUZZLES.length - 1))}.`);
}
