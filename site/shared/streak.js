// The site-wide streak: consecutive UK days on which at least one game was
// completed (won or lost).

import { addDays } from './day.js';

const KEY = 'completions';
const KEEP = 400;

function completions(store) {
  const days = store.get(KEY, []);
  return Array.isArray(days) ? days.filter(d => typeof d === 'string') : [];
}

export function markCompleted(store, day) {
  const days = [...new Set([...completions(store), day])].sort().slice(-KEEP);
  store.set(KEY, days);
}

/** Days in a row up to today, or up to yesterday if today isn't done yet. */
export function siteStreak(store, today) {
  const days = new Set(completions(store));
  let day = days.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (days.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}
