import { test } from 'node:test';
import assert from 'node:assert/strict';
import { monthCells, cellLabel } from '../site/shared/calendar.js';

const opts = { launch: '2026-12-14', today: '2026-12-21', shown: '2026-12-15', stateOf: n => (n === 1 ? 'won' : 'unplayed') };
const days = cells => cells.filter(Boolean);
const open = cells => cells.filter(c => c?.open).map(c => c.date);

test('December 2026 starts on a Tuesday and has 31 days', () => {
  const cells = monthCells('2026-12', opts);
  assert.equal(cells.findIndex(Boolean), 1);
  assert.equal(days(cells).length, 31);
  assert.equal(days(cells)[30].day, '2026-12-31');
});

test('months starting on Monday and Sunday, and February, are laid out right', () => {
  assert.equal(monthCells('2027-02', opts).findIndex(Boolean), 0);
  assert.equal(days(monthCells('2027-02', opts)).length, 28);
  assert.equal(monthCells('2027-08', opts).findIndex(Boolean), 6);
  assert.equal(days(monthCells('2028-02', opts)).length, 29);
});

test('only days from launch to today open', () => {
  assert.deepEqual(open(monthCells('2026-12', opts)), [14, 15, 16, 17, 18, 19, 20, 21]);
  assert.deepEqual(open(monthCells('2027-01', opts)), []);
});

test('days past the end of a schedule do not open', () => {
  const stateOf = n => (n > 3 ? 'none' : 'unplayed');
  assert.deepEqual(open(monthCells('2026-12', { ...opts, stateOf })), [14, 15, 16]);
});

test('the puzzle being shown is marked', () => {
  assert.deepEqual(days(monthCells('2026-12', opts)).filter(c => c.shown).map(c => c.date), [15]);
});

test('labels say the date and state in words', () => {
  const label = state => cellLabel(days(monthCells('2026-12', { ...opts, stateOf: () => state }))[13]);
  assert.equal(label('won'), 'Monday 14 December: solved');
  assert.equal(label('lost'), 'Monday 14 December: missed out');
  assert.equal(label('playing'), 'Monday 14 December: in progress');
  assert.equal(label('unplayed'), 'Monday 14 December: not played');
});
