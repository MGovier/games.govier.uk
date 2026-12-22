import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';
import { SEASONS } from '../site/shared/season.js';

const site = new URL('../site/', import.meta.url);
const read = p => readFileSync(new URL(p, site), 'utf8');
const script = read('shared/season-init.js');

/** Runs season-init.js at the instant `start`. */
function open(start, search = '') {
  let now = start;
  const page = { dataset: {}, changes: 0, tick: null, setNow: t => { now = t; } };
  vm.runInNewContext(script, {
    Date: class extends Date { constructor() { super(now); } },
    Intl,
    URLSearchParams,
    CustomEvent: class {},
    location: { search },
    setInterval: fn => { page.tick = fn; },
    window: { addEventListener() {} },
    document: {
      documentElement: { dataset: page.dataset },
      addEventListener() {},
      dispatchEvent: () => { page.changes++; },
    },
  });
  return page;
}

const seasonOn = day => open(`${day}T12:00:00Z`).dataset.season;

test('each holiday lasts from the day before to the day after', () => {
  const holidays = {
    'new-year': ['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'],
    valentines: ['2027-02-12', '2027-02-13', '2027-02-14', '2027-02-15', '2027-02-16'],
    easter: ['2027-03-26', '2027-03-27', '2027-03-28', '2027-03-29', '2027-03-30'],
    halloween: ['2027-10-29', '2027-10-30', '2027-10-31', '2027-11-01', '2027-11-02'],
    bonfire: ['2027-11-03', '2027-11-04', '2027-11-05', '2027-11-06', '2027-11-07'],
    christmas: ['2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'],
  };
  assert.deepEqual(Object.keys(holidays), Object.keys(SEASONS));
  for (const [name, days] of Object.entries(holidays)) {
    assert.deepEqual(days.map(seasonOn), [undefined, name, name, name, undefined], name);
  }
});

test('Easter Sunday is found each year', () => {
  for (const day of ['2028-04-16', '2029-04-01', '2030-04-21', '2035-03-25', '2038-04-25', '2049-04-18']) {
    assert.equal(seasonOn(day), 'easter', day);
  }
});

test('the season goes by the UK date, in summer time too', () => {
  assert.equal(open('2027-10-29T22:59:00Z').dataset.season, undefined);
  assert.equal(open('2027-10-29T23:00:00Z').dataset.season, 'halloween');
});

test('a page left open changes at midnight', () => {
  const page = open('2026-12-23T23:59:30Z');
  page.tick();
  assert.equal(page.changes, 0);
  page.setNow('2026-12-24T00:00:30Z');
  page.tick();
  assert.equal(page.dataset.season, 'christmas');
  page.setNow('2026-12-27T00:00:30Z');
  page.tick();
  assert.ok(!('season' in page.dataset));
  assert.equal(page.changes, 2);
});

test('?season= previews a real season and ignores anything else', () => {
  for (const name of Object.keys(SEASONS)) {
    assert.equal(open('2027-06-15T12:00:00Z', `?season=${name}`).dataset.season, name);
  }
  assert.equal(open('2027-06-15T12:00:00Z', '?season=toString').dataset.season, undefined);
});

test('every season has its pictures', () => {
  const css = read('shared/season.css');
  for (const name of Object.keys(SEASONS)) {
    for (const file of [`shared/seasons/${name}.svg`, `shared/seasons/${name}-bit.svg`]) {
      assert.ok(existsSync(new URL(file, site)), file);
      assert.ok(css.includes(`url("/${file}")`), file);
    }
  }
});

test('every page but the stats has the seasons', () => {
  const pages = readdirSync(site, { recursive: true }).filter(p => p.endsWith('.html') && !p.startsWith('stats'));
  assert.ok(pages.length >= 7);
  for (const page of pages) {
    assert.match(read(page), /<script src="\/shared\/season-init\.js">/, page);
    assert.match(read(page), /href="\/shared\/season\.css"/, page);
  }
});
