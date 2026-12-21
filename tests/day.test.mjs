import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukDate, puzzleNumber, addDays, msUntilNextUkMidnight, longDate, shortDate, chosenDay } from '../site/shared/day.js';

test('ukDate uses UK time across BST', () => {
  assert.equal(ukDate(new Date('2026-06-30T23:30:00Z')), '2026-07-01');
  assert.equal(ukDate(new Date('2026-12-31T23:30:00Z')), '2026-12-31');
});

test('puzzleNumber counts from launch', () => {
  assert.equal(puzzleNumber('2026-12-22', '2026-12-22'), 1);
  assert.equal(puzzleNumber('2027-03-29', '2026-12-22'), 98);
  assert.equal(puzzleNumber('2026-12-14'), 1);
  assert.equal(puzzleNumber('2026-12-21'), 8);
});

test('addDays crosses months and years', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
});

test('msUntilNextUkMidnight handles GMT, BST and both changeovers', () => {
  // 23:00 GMT on the night before the clocks go forward: midnight is still GMT.
  assert.equal(msUntilNextUkMidnight(new Date('2027-03-27T23:00:00Z')), 3600000);
  // 23:30 BST in summer.
  assert.equal(msUntilNextUkMidnight(new Date('2027-07-01T22:30:00Z')), 1800000);
  // 23:00 BST on the night before the clocks go back: midnight is still BST.
  assert.equal(msUntilNextUkMidnight(new Date('2027-10-30T22:00:00Z')), 3600000);
});

test('longDate', () => {
  assert.equal(longDate('2026-12-21'), 'Monday 21 December');
});

import { spawnSync } from 'node:child_process';

test('ukDate does not depend on how en-CA formats dates', () => {
  // Simulate a locale-data change that formats en-CA as M/D/YYYY.
  const code = `
    const Real = Intl.DateTimeFormat;
    Intl.DateTimeFormat = class extends Real {
      format(d) {
        const p = Object.fromEntries(super.formatToParts(d).map(x => [x.type, x.value]));
        return this.resolvedOptions().locale.startsWith('en-CA') ? p.month + '/' + p.day + '/' + p.year : super.format(d);
      }
    };
    const { ukDate, puzzleNumber } = await import(${JSON.stringify(new URL('../site/shared/day.js', import.meta.url).href)});
    const d = ukDate(new Date('2026-06-30T23:30:00Z'));
    console.log(d, puzzleNumber(d, '2026-06-30'));
  `;
  const r = spawnSync(process.execPath, ['--input-type=module', '-e', code], { encoding: 'utf8' });
  assert.equal(r.stdout.trim(), '2026-07-01 2');
});

test('shortDate is the day and short month', () => {
  assert.equal(shortDate('2026-12-14'), '14 Dec');
  assert.equal(shortDate('2027-06-01'), '1 Jun');
});

test('chosenDay opens a real day from launch to today, else today', () => {
  const pick = q => chosenDay(q, '2026-12-14', '2026-12-21');
  assert.equal(pick('?day=2026-12-14'), '2026-12-14');
  assert.equal(pick('?day=2026-12-21'), '2026-12-21');
  for (const q of ['', '?day=', '?day=junk', '?day=2026-12-13', '?day=2026-12-22', '?day=2026-02-30', '?day=2026-12-1']) {
    assert.equal(pick(q), '2026-12-21', q);
  }
  // Impossible dates inside the range too, not only outside it.
  assert.equal(chosenDay('?day=2027-02-30', '2026-12-14', '2027-04-01'), '2027-04-01');
});
