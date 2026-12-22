import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import worker from '../worker/index.js';
import { axisTop } from '../worker/stats.js';
import { addDays, longDate, ukDate } from '../site/shared/day.js';

const read = p => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const TODAY = ukDate(new Date());

/** Stands in for Cloudflare's cache, which this empties. */
function emptyCache() {
  const kept = new Map();
  globalThis.caches = { default: { match: async key => kept.get(key)?.clone(), put: async (key, response) => void kept.set(key, response) } };
  return kept;
}

/** The Worker with a SQLite table of `rows`, [day, game, event, device, country, total], in place of D1. */
function setUp(rows = [], { allowed = true } = {}) {
  const kept = emptyCache();
  const db = new DatabaseSync(':memory:');
  db.exec(read('worker/schema.sql'));
  for (const r of rows) db.prepare('INSERT INTO tally VALUES (?, ?, ?, ?, ?, ?)').run(...r);
  const reads = { count: 0 };
  const env = {
    LIMIT: { limit: async () => ({ success: allowed }) },
    DB: { prepare: sql => ({ bind: (...values) => ({ all: async () => { reads.count++; return { results: db.prepare(sql).all(...values) }; } }) }) },
  };
  const get = async (path = '/stats', method = 'GET') => {
    const waiting = [];
    const response = await worker.fetch(new Request(`https://games.govier.uk${path}`, { method }), env, { waitUntil: p => waiting.push(p) });
    await Promise.all(waiting);
    return { status: response.status, headers: response.headers, body: await response.text() };
  };
  return { get, reads, kept };
}
const ask = (rows, { path, method, allowed } = {}) => setUp(rows, { allowed }).get(path, method);
const text = html => html.replace(/<svg[^]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');

test('it answers at /stats, with or without a slash, and only to reasonable requests', async () => {
  assert.equal((await ask()).status, 200);
  assert.equal((await ask([], { path: '/stats/' })).status, 200);
  assert.equal((await ask([], { path: '/stats/more' })).status, 404);
  assert.equal((await ask([], { method: 'POST' })).status, 405);
  assert.equal((await ask([], { allowed: false })).status, 429);
});

test('nothing on the site gives the page away, and search engines leave it out', async () => {
  assert.match((await ask()).headers.get('X-Robots-Tag'), /noindex/);
  for (const p of ['site/index.html', 'site/home.js', 'site/robots.txt']) assert.doesNotMatch(read(p), /stats\b(?!\.js)/, p);
});

test('the page has the same security headers as the rest of the site, and is never cached', async () => {
  const { headers, body } = await ask();
  const everywhere = read('site/_headers').split('\n\n')[0].split('\n').slice(1);
  assert.ok(everywhere.length >= 5);
  for (const line of everywhere) {
    const [, name, value] = /^ +([^:]+): (.+)$/.exec(line);
    assert.equal(headers.get(name), value, name);
  }
  assert.match(headers.get('Cache-Control'), /no-store/);
  assert.doesNotMatch(body, / style=| on\w+=|<style|<script>/);
});

test('the totals are added up by day, game, device and country', async () => {
  const yesterday = addDays(TODAY, -1);
  const { body } = await ask([
    [TODAY, 'sorted', 'started', 'mobile', 'GB', 1200],
    [TODAY, 'sorted', 'completed', 'mobile', 'GB', 800],
    [TODAY, 'one-line', 'started', 'desktop', 'FR', 34],
    [yesterday, 'sorted', 'started', 'desktop', 'XX', 6],
    [addDays(TODAY, -60), 'sorted', 'started', 'mobile', 'GB', 9000], // out of range
  ]);
  const page = text(body);
  for (const part of [
    'Started today 1,234', 'Finished today 800', 'Started in 30 days 1,240', 'Finished in 30 days 800',
    'Sorted 1,206 800', 'One Line 34 0', 'Ten Stories 0 0', 'Phones and tablets 1,200 800', 'Computers 40 0',
    'United Kingdom 1,200 800', 'France 34 0', 'Not known 6 0', `${longDate(yesterday)} 6 0`,
  ]) assert.ok(page.includes(part), `${part} in ${page}`);
  assert.ok(text((await ask([[addDays(TODAY, -60), 'sorted', 'started', 'mobile', 'GB', 9000]], { path: '/stats?days=90' })).body).includes('Started in 90 days 9,000'));
});

test('the smaller countries are put together, and an empty table still makes a page', async () => {
  const codes = ['GB', 'FR', 'DE', 'ES', 'IT', 'IE', 'US', 'CA', 'AU', 'NZ', 'JP', 'IN'];
  const { body } = await ask(codes.map((c, i) => [TODAY, 'sorted', 'started', 'mobile', c, 20 - i]));
  assert.ok(text(body).includes('New Zealand 11 0 2 more 19 0'));
  assert.match((await ask()).body, /Nothing has been counted/);
});

test('the scale stops at a round number with a whole half', () => {
  assert.deepEqual([0, 1, 3, 5, 9, 11, 41, 999].map(axisTop), [2, 2, 4, 6, 10, 20, 60, 1000]);
});

test('the totals are read once for each view, whatever else is in the address', async () => {
  const { get, reads, kept } = setUp([[TODAY, 'sorted', 'started', 'mobile', 'GB', 7]]);
  const fresh = await get('/stats');
  for (const path of ['/stats', '/stats/', '/stats?days=30', '/stats?days=31', '/stats?x=1', '/stats?days=30&x=2']) {
    const again = await get(path);
    assert.equal(again.body, fresh.body, path);
    assert.deepEqual([...again.headers], [...fresh.headers], path);
  }
  assert.equal(reads.count, 1);
  assert.notEqual((await get('/stats?days=7')).body, fresh.body);
  await get('/stats?days=90');
  assert.equal(reads.count, 3);
  for (const response of kept.values()) assert.equal(response.headers.get('Cache-Control'), 'max-age=600');
});
