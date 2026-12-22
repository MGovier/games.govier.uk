// Mini Crossword's schedule: puzzle n is counted from CROSSWORD_LAUNCH, and
// the puzzles are in puzzles/, in a file for each month.
//
// After launch the list is append-only. Never remove, reorder or change a
// puzzle that has been played; CI checks this (tools/answers-guard.mjs).
// Every clue is written by hand: see docs/crossword-puzzle-guide.md.
//
// In a grid, # is a black square. Clues are in number order, each with its
// answer, which must match the grid (tests/crossword-puzzles.test.mjs).

import { createSchedule } from '../shared/schedule.js';

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const CROSSWORD_LAUNCH = '2026-12-14';

// The UK date of the last puzzle. Move it on when adding more.
export const CROSSWORD_LAST = '2027-03-20';

export const schedule = createSchedule({
  launch: CROSSWORD_LAUNCH,
  last: CROSSWORD_LAST,
  load: month => import(`./puzzles/${month}.js`),
});
