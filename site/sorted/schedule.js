// Sorted's schedule: puzzle n is counted from SORTED_LAUNCH, and the puzzles
// are in puzzles/, in a file for each month.
//
// After launch the list is append-only. Never remove, reorder or change a
// puzzle that has been played; CI checks this (tools/answers-guard.mjs).
// Every puzzle is written by hand: see "Content rules" in
// docs/superpowers/specs/2026-12-21-sorted-design.md. `notes` names the red
// herrings and why each can only go where it is; the game doesn't show it.

import { createSchedule } from '../shared/schedule.js';

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const SORTED_LAUNCH = '2026-12-14';

// The UK date of the last puzzle. Move it on when adding more.
export const SORTED_LAST = '2027-03-20';

export const schedule = createSchedule({
  launch: SORTED_LAUNCH,
  last: SORTED_LAST,
  load: month => import(`./puzzles/${month}.js`),
});
