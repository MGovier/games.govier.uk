// Squiggle's schedule: puzzle n is counted from SQUIGGLE_LAUNCH, and the
// puzzles are in puzzles/, in a file for each month.
//
// After launch the list is append-only. Never remove, reorder or change a
// puzzle that has been played; CI checks this (tools/answers-guard.mjs).
// The themes are written by hand in tools/squiggle/themes.txt and fitted into
// grids by tools/squiggle/generate.mjs: see docs/squiggle-puzzle-guide.md.

import { createSchedule } from '../shared/schedule.js';

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const SQUIGGLE_LAUNCH = '2026-12-14';

// The UK date of the last puzzle. Move it on when adding more.
export const SQUIGGLE_LAST = '2027-03-20';

export const schedule = createSchedule({
  launch: SQUIGGLE_LAUNCH,
  last: SQUIGGLE_LAST,
  load: month => import(`./puzzles/${month}.js`),
});
