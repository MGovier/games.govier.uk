// Turns the totals from /stats/data into what the stats page shows. Each list
// has a { name, started, completed } for each row.

import { addDays } from '../shared/day.js';

const TOP_COUNTRIES = 10;

/** The rows of `rows` added together, { started, completed }. */
export const add = rows => rows.reduce((sum, r) => ({ started: sum.started + r.started, completed: sum.completed + r.completed }), { started: 0, completed: 0 });

/**
 * Every day up to `today`, in order, from the first with a count: the days
 * before counting began weren't really zero. Empty if nothing was counted.
 */
export function everyDay(days, today) {
  if (!days.length) return [];
  const counted = new Map(days.map(d => [d.name, d]));
  const all = [];
  for (let d = [...counted.keys()].sort()[0]; d <= today; d = addDays(d, 1)) {
    all.push(counted.get(d) ?? { name: d, started: 0, completed: 0 });
  }
  return all;
}

const regions = new Intl.DisplayNames('en-GB', { type: 'region' });
const countryName = code => (code === 'XX' ? 'Not known' : regions.of(code));

/** The top countries by name, with the rest added together. */
export function topCountries(countries) {
  const top = countries.slice(0, TOP_COUNTRIES).map(c => ({ ...c, name: countryName(c.name) }));
  const rest = countries.slice(TOP_COUNTRIES);
  return rest.length ? [...top, { name: `${rest.length} more`, ...add(rest) }] : top;
}

/** The lowest of 2, 4, 6, 8, 10, 20, 40… that is at least `n`, so that half of it is whole. */
export function axisTop(n) {
  for (let size = 1; ; size *= 10) {
    for (const step of [2, 4, 6, 8, 10]) if (step * size >= n) return step * size;
  }
}
