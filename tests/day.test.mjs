import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ukDate, puzzleNumber, addDays, msUntilNextUkMidnight, longDate } from '../site/shared/day.js';

test('ukDate uses UK time across BST', () => {
  assert.equal(ukDate(new Date('2026-06-30T23:30:00Z')), '2026-07-01');
  assert.equal(ukDate(new Date('2026-12-31T23:30:00Z')), '2026-12-31');
});

test('puzzleNumber counts from launch', () => {
  assert.equal(puzzleNumber('2026-12-22', '2026-12-22'), 1);
  assert.equal(puzzleNumber('2027-03-29', '2026-12-22'), 98);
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
