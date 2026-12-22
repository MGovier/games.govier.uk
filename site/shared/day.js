// Dates for the daily puzzles. A "day" is the UK calendar date
// (Europe/London) as 'YYYY-MM-DD', so everyone gets the same puzzle and it
// changes at UK midnight.

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const LAUNCH_DATE = '2026-12-14';

const DAY_MS = 86400000;

const ukFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/London',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** The UK calendar date at the instant `now`, as 'YYYY-MM-DD'. */
export function ukDate(now) {
  // Built from parts, so it does not depend on any locale's date pattern.
  const p = Object.fromEntries(ukFormat.formatToParts(now).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}

function utcMidnight(day) {
  const [y, m, d] = day.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUtc(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

/** The month of `day`, as 'YYYY-MM'. */
export const monthOf = day => day.slice(0, 7);

/** The puzzle number for `day`; 1 on the launch day. */
export function puzzleNumber(day, launch = LAUNCH_DATE) {
  return Math.round((utcMidnight(day) - utcMidnight(launch)) / DAY_MS) + 1;
}

/** `day` moved by `n` days (negative for earlier). */
export function addDays(day, n) {
  return fromUtc(utcMidnight(day) + n * DAY_MS);
}

/** Milliseconds from `now` until the next UK midnight. */
export function msUntilNextUkMidnight(now) {
  const tomorrow = addDays(ukDate(now), 1);
  const base = utcMidnight(tomorrow);
  // UK midnight is 00:00 UTC in winter and 23:00 UTC the evening before in
  // summer; take the earliest candidate that is already tomorrow in the UK.
  const midnight = [base - 3600000, base].find(c => ukDate(new Date(c)) === tomorrow);
  return midnight - now.getTime();
}

const longFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});

/** 'Monday 21 December' for '2026-12-21'. */
export function longDate(day) {
  return longFormat.format(new Date(utcMidnight(day))).replace(',', '');
}

const shortFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'short' });

/** '14 Dec' for '2026-12-14'. */
export function shortDate(day) {
  return shortFormat.format(new Date(utcMidnight(day)));
}

/**
 * The day whose puzzle a page shows: the one named by ?day= in `search` if it
 * is a real date from `launch` to `today`, otherwise `today`.
 */
export function chosenDay(search, launch, today) {
  const day = new URLSearchParams(search).get('day') ?? '';
  const real = /^\d{4}-\d{2}-\d{2}$/.test(day) && fromUtc(utcMidnight(day)) === day;
  return real && day >= launch && day <= today ? day : today;
}
