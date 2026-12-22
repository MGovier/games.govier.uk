// The numbers for the page in site/stats/, as JSON from /stats/data. Nothing
// links to that page, but anyone who has the address can see it, so this must
// only ever return totals.

import { GAMES } from './count.js';
import { addDays, ukDate } from '../site/shared/day.js';

const RANGES = [7, 30, 90];
const DEFAULT_RANGE = 30;
const KEEP = 600; // seconds an answer is kept before the totals are read again

const reply = (status, body = null) => new Response(body, {
  status,
  headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...(body && { 'Content-Type': 'application/json' }) },
});

/** The reply to a request for /stats/data. */
export async function stats(request, env, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return reply(405);
  const { success } = await env.LIMIT.limit({ key: `stats:${request.headers.get('CF-Connecting-IP') ?? ''}` });
  if (!success) return reply(429);

  const asked = Number(new URL(request.url).searchParams.get('days'));
  const range = RANGES.includes(asked) ? asked : DEFAULT_RANGE;
  const today = ukDate(new Date());

  // Reading the totals uses up the database's daily allowance, which counting
  // needs too, so each answer is kept for a while however often it is asked for.
  // The key has nothing else from the address, or adding to it would get past this.
  const key = new URL(`/stats/data?days=${range}&on=${today}`, request.url).href;
  const kept = await caches.default.match(key);
  if (kept) return reply(200, kept.body);
  const body = JSON.stringify({ range, today, ...await totals(env.DB, addDays(today, 1 - range)) });
  ctx.waitUntil(caches.default.put(key, new Response(body, { headers: { 'Cache-Control': `max-age=${KEEP}` } })));
  return reply(200, body);
}

/**
 * The totals since the UK date `from`: { days, games, devices, countries }, each
 * a list of { name, started, completed }, most started first. Every game is
 * there, by its name, even if nobody has played it. The rows are read once and
 * added up here, as a query for each list would read them all again.
 */
async function totals(db, from) {
  const { results } = await db.prepare(`SELECT day, game, device, country,
      SUM(CASE WHEN event = 'started' THEN total ELSE 0 END) AS started,
      SUM(CASE WHEN event = 'completed' THEN total ELSE 0 END) AS completed
    FROM tally WHERE day >= ? GROUP BY day, game, device, country`).bind(from).all();
  const by = (nameOf, names = []) => {
    const sums = new Map(names.map(name => [name, { name, started: 0, completed: 0 }]));
    for (const row of results) {
      const name = nameOf(row);
      if (!sums.has(name)) sums.set(name, { name, started: 0, completed: 0 });
      const sum = sums.get(name);
      sum.started += row.started;
      sum.completed += row.completed;
    }
    return [...sums.values()].sort((a, b) => b.started - a.started || (a.name < b.name ? -1 : 1));
  };
  return {
    days: by(r => r.day),
    games: by(r => GAMES[r.game] ?? r.game, Object.values(GAMES)),
    devices: by(r => r.device),
    countries: by(r => r.country),
  };
}
