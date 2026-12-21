// The site-wide streak: consecutive UK days on which at least one game was
// completed (won or lost). Stored as the current run, { start, end }, so it
// can grow without limit.

import { addDays, puzzleNumber } from './day.js';

const KEY = 'streak';
const OLD_KEY = 'completions'; // the list of days kept before the run record
const isDay = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);

/** The latest run of consecutive days in the old completions list. */
function runFromOldList(store) {
  const list = store.get(OLD_KEY, []);
  const days = Array.isArray(list) ? [...new Set(list.filter(isDay))].sort() : [];
  if (!days.length) return null;
  let start = days.at(-1);
  while (days.includes(addDays(start, -1))) start = addDays(start, -1);
  return { start, end: days.at(-1) };
}

function currentRun(store) {
  const run = store.get(KEY, null);
  if (run === null) return runFromOldList(store);
  const ok = run && typeof run === 'object' && isDay(run.start) && isDay(run.end) && run.start <= run.end;
  return ok ? run : null;
}

export function markCompleted(store, day) {
  const run = currentRun(store);
  let next;
  if (!run || day > addDays(run.end, 1)) next = { start: day, end: day };
  else if (day === addDays(run.end, 1)) next = { start: run.start, end: day };
  else if (day === addDays(run.start, -1)) next = { start: day, end: run.end };
  else return; // already counted, or an older day that doesn't touch the run
  store.set(KEY, next);
}

/** Days in a row up to today, or up to yesterday if today isn't done yet. */
export function siteStreak(store, today) {
  const run = currentRun(store);
  if (!run || run.end > today || run.end < addDays(today, -1)) return 0;
  return puzzleNumber(run.end, run.start);
}
