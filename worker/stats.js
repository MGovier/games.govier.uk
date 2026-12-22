// The page at /stats, which shows the daily totals. Nothing links to it and
// search engines are told to leave it out, but anyone who has the address can
// see it, so it must only ever show totals.

import { GAMES } from './count.js';
import { addDays, longDate, shortDate, ukDate } from '../site/shared/day.js';

const RANGES = [7, 30, 90];
const DEFAULT_RANGE = 30;
const TOP_COUNTRIES = 10;
const KEEP = 600; // seconds a page is kept before the totals are read again

const HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex',
  // site/_headers covers only static files. tests/stats.test.mjs checks these match it.
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; media-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  'Strict-Transport-Security': 'max-age=31536000',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
};

const reply = (status, body, headers) => new Response(body, {
  status, headers: { ...HEADERS, 'Content-Type': 'text/plain; charset=utf-8', ...headers },
});

/** The reply to a request for /stats. */
export async function stats(request, env, ctx) {
  if (request.method !== 'GET' && request.method !== 'HEAD') return reply(405, 'Method not allowed');
  const { success } = await env.LIMIT.limit({ key: `stats:${request.headers.get('CF-Connecting-IP') ?? ''}` });
  if (!success) return reply(429, 'Too many requests. Wait a minute.');

  const asked = Number(new URL(request.url).searchParams.get('days'));
  const range = RANGES.includes(asked) ? asked : DEFAULT_RANGE;
  const today = ukDate(new Date());
  const html = { 'Content-Type': 'text/html; charset=utf-8' };

  // Reading the totals uses up the database's daily allowance, which counting
  // needs too, so each page is kept for a while however often it is asked for.
  // The key has nothing else from the address, or adding to it would get past this.
  const key = new URL(`/stats?days=${range}&on=${today}`, request.url).href;
  const kept = await caches.default.match(key);
  if (kept) return reply(200, kept.body, html);
  const body = page(await totals(env.DB, addDays(today, 1 - range)), range, today);
  ctx.waitUntil(caches.default.put(key, new Response(body, { headers: { 'Cache-Control': `max-age=${KEEP}` } })));
  return reply(200, body, html);
}

// ---------- the totals ----------

/**
 * The totals since the UK date `from`: { first, day, game, device, country }.
 * `first` is the first day with a count, or null, and the rest are lists of
 * { name, started, completed }, most started first. The rows are read once and
 * added up here, as a query for each list would read them all again.
 */
async function totals(db, from) {
  const { results } = await db.prepare(`SELECT day, game, device, country,
      SUM(CASE WHEN event = 'started' THEN total ELSE 0 END) AS started,
      SUM(CASE WHEN event = 'completed' THEN total ELSE 0 END) AS completed
    FROM tally WHERE day >= ? GROUP BY day, game, device, country`).bind(from).all();
  const by = column => {
    const sums = new Map();
    for (const row of results) {
      const name = row[column];
      if (!sums.has(name)) sums.set(name, { name, started: 0, completed: 0 });
      const sum = sums.get(name);
      sum.started += row.started;
      sum.completed += row.completed;
    }
    return [...sums.values()].sort((a, b) => b.started - a.started || (a.name < b.name ? -1 : 1));
  };
  const day = by('day');
  const first = day.reduce((min, { name }) => (min === null || name < min ? name : min), null);
  return { first, day, game: by('game'), device: by('device'), country: by('country') };
}

const add = rows => rows.reduce((sum, r) => ({ started: sum.started + r.started, completed: sum.completed + r.completed }), { started: 0, completed: 0 });

/** The lowest of 2, 4, 6, 8, 10, 20, 40… that is at least `n`, so that half of it is whole. */
export function axisTop(n) {
  for (let size = 1; ; size *= 10) {
    for (const step of [2, 4, 6, 8, 10]) if (step * size >= n) return step * size;
  }
}

// ---------- the page ----------

const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const number = n => n.toLocaleString('en-GB');
const percent = x => `${+(x * 100).toFixed(2)}%`;
const DEVICES = { mobile: 'Phones and tablets', desktop: 'Computers' };
const regions = new Intl.DisplayNames('en-GB', { type: 'region' });
const countryName = code => (code === 'XX' ? 'Not known' : regions.of(code));

// The charts are drawn with SVG attributes, as the Content Security Policy
// blocks inline styles. A bar is an oversized rounded box slid partly out of
// view, which leaves it square where it meets the axis.
const bar = share => `<svg class="across" aria-hidden="true">${share ? `<rect x="${percent(share - 2)}" width="200%" height="100%" rx="4"/>` : ''}</svg>`;
const column = (share, title) => `<svg><title>${escape(title)}</title><rect class="hit" width="100%" height="100%"/>${share ? `<rect y="${percent(1 - share)}" width="100%" height="200%" rx="3"/>` : ''}</svg>`;

/** A table of `rows`, { label, started, completed }, with a bar for the games started. */
function table(title, heading, rows, bars = true) {
  const most = Math.max(1, ...rows.map(r => r.started));
  return `<table>
<caption>${title}</caption>
<thead><tr><th scope="col">${heading}</th>${bars ? '<td></td>' : ''}<th scope="col">Started</th><th scope="col">Finished</th></tr></thead>
<tbody>
${rows.map(r => `<tr><th scope="row">${escape(r.label)}</th>${bars ? `<td class="chart">${bar(r.started / most)}</td>` : ''}<td>${number(r.started)}</td><td>${number(r.completed)}</td></tr>`).join('\n')}
</tbody>
</table>`;
}

function daysChart(days) {
  const top = axisTop(Math.max(...days.map(d => d.started)));
  const title = d => `${longDate(d.name)}: ${number(d.started)} started, ${number(d.completed)} finished`;
  return `<figure>
<figcaption>Games started each day</figcaption>
<div class="plot">
<div class="scale" aria-hidden="true"><span>${number(top)}</span><span>${number(top / 2)}</span><span>0</span></div>
<div class="columns" role="img" aria-label="Column chart of games started each day. The table called Every day has the numbers.">${days.map(d => column(d.started / top, title(d))).join('')}</div>
<div class="ends" aria-hidden="true"><span>${shortDate(days[0].name)}</span>${days.length > 1 ? `<span>${shortDate(days.at(-1).name)}</span>` : ''}</div>
</div>
</figure>`;
}

function page({ first, day, game, device, country }, range, today) {
  const none = { started: 0, completed: 0 };
  const days = [];
  // From the first day with a count, as the days before counting began weren't really zero.
  for (let d = first ?? today; d <= today; d = addDays(d, 1)) days.push({ name: d, ...none, ...day.find(r => r.name === d) });
  const all = add(day);
  const now = days.at(-1);
  const named = Object.keys(GAMES).filter(g => !game.some(r => r.name === g)).map(name => ({ name, ...none }));
  const rest = country.slice(TOP_COUNTRIES);
  const label = (rows, name) => rows.map(r => ({ ...r, label: name(r.name) }));
  const countries = label(country.slice(0, TOP_COUNTRIES), countryName);
  if (rest.length) countries.push({ label: `${rest.length} more`, ...add(rest) });
  const tile = (name, n) => `<div><dt>${name}</dt><dd>${number(n)}</dd></div>`;

  return `<!DOCTYPE html>
<html lang="en-GB" class="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Stats · Daily Puzzles</title>
<meta name="robots" content="noindex">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<script src="/shared/theme-init.js"></script>
<link rel="stylesheet" href="/shared/base.css">
<link rel="stylesheet" href="/shared/theme.css">
<link rel="stylesheet" href="/stats.css">
</head>
<body>
<main class="page stats">
<div class="topbar"><a class="back" href="/">← All games</a></div>
<h1>Stats</h1>
<nav aria-label="Days shown">${RANGES.map(r => `<a href="/stats?days=${r}"${r === range ? ' aria-current="page"' : ''}>${r} days</a>`).join('')}</nav>
<dl>
${tile('Started today', now.started)}
${tile('Finished today', now.completed)}
${tile(`Started in ${range} days`, all.started)}
${tile(`Finished in ${range} days`, all.completed)}
</dl>
${first ? `${daysChart(days)}
${table('Games', 'Game', [...label(game, g => GAMES[g] ?? g), ...label(named, g => GAMES[g])])}
${table('Devices', 'Device', label(device, d => DEVICES[d] ?? d))}
${table('Countries', 'Country', countries)}
<details><summary>Every day</summary>
${table('Every day', 'Day', label(days.toReversed(), longDate), false)}
</details>` : '<p>Nothing has been counted in these days yet.</p>'}
<p class="note">These count games, not people. A game counts as started at the first guess or move, and as finished whether won or lost. The numbers can be up to ${KEEP / 60} minutes old.</p>
</main>
</body>
</html>
`;
}
