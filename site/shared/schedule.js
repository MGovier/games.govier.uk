// A game's puzzles, kept in a file for each month so that a page loads only
// the ones it needs. Puzzle n is still counted from the launch date.

import { addDays, monthOf, puzzleNumber } from './day.js';

/**
 * The puzzles from `launch` to `last`, both UK dates. `load(month)` imports
 * the file for 'YYYY-MM', whose PUZZLES has an entry for each day in order.
 */
export function createSchedule({ launch, last, load }) {
  const count = puzzleNumber(last, launch);
  const loaded = new Map(); // month to its puzzles
  const loading = new Map(); // month to the promise of them

  const has = n => Number.isInteger(n) && n >= 1 && n <= count;

  return {
    launch,
    last,
    count,

    /** Whether there is a puzzle `n`, loaded or not. */
    has,

    /** The month puzzle `n` is played in, as 'YYYY-MM'. */
    monthOf: n => monthOf(addDays(launch, n - 1)),

    /** Load `month`, if it has puzzles. Rejects if it can't, and may be tried again. */
    async load(month) {
      if (month < monthOf(launch) || month > monthOf(last)) return;
      if (!loading.has(month)) {
        loading.set(month, load(month).then(m => { loaded.set(month, m.PUZZLES); }));
      }
      try {
        await loading.get(month);
      } catch (e) {
        loading.delete(month);
        throw e;
      }
    },

    /** Puzzle `n`, or null if there is none or its month isn't loaded. */
    get(n) {
      if (!has(n)) return null;
      const day = addDays(launch, n - 1);
      const month = monthOf(day);
      const first = month === monthOf(launch) ? launch : `${month}-01`;
      return loaded.get(month)?.[puzzleNumber(day, first) - 1] ?? null;
    },
  };
}
