import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswers, checkLaunch } from '../tools/answers-guard.mjs';

const old = ['aaaaa', 'bbbbb', 'ccccc', 'ddddd', 'eeeee'];
const launch = '2027-01-04';
const today = '2027-01-06'; // puzzle 3

test('changing a played answer is a problem', () => {
  const next = [...old]; next[1] = 'zzzzz';
  assert.equal(checkAnswers(old, next, launch, today).length, 1);
});

test('changing today\'s answer is a problem', () => {
  const next = [...old]; next[2] = 'zzzzz';
  assert.equal(checkAnswers(old, next, launch, today).length, 1);
});

test('changing tomorrow\'s answer is a problem', () => {
  const next = [...old]; next[3] = 'zzzzz';
  assert.equal(checkAnswers(old, next, launch, today).length, 1);
});

test('changing a later answer is allowed', () => {
  const next = [...old]; next[4] = 'zzzzz';
  assert.deepEqual(checkAnswers(old, next, launch, today), []);
});

test('shortening the list is a problem', () => {
  assert.equal(checkAnswers(old, old.slice(0, -1), launch, today).length, 1);
});

test('appending is allowed', () => {
  assert.deepEqual(checkAnswers(old, [...old, 'fffff'], launch, today), []);
});

test('before launch anything goes', () => {
  assert.deepEqual(checkAnswers(old, ['zzzzz'], launch, '2027-01-03'), []);
});

test('the launch date cannot move once launched', () => {
  assert.equal(checkLaunch('2027-01-04', '2027-02-01', '2027-01-06').length, 1);
  assert.deepEqual(checkLaunch('2027-01-04', '2027-01-04', '2027-01-06'), []);
  assert.deepEqual(checkLaunch('2027-01-04', '2027-02-01', '2027-01-03'), []);
});

// ---- Sorted ----

import { checkPuzzles } from '../tools/answers-guard.mjs';

const puzzle = t => ({ groups: [{ level: 1, field: 'other', theme: 'x', tiles: [t, 'B', 'C', 'D'] }], notes: 'n' });
const oldP = ['A1', 'A2', 'A3', 'A4', 'A5'].map(puzzle);
const changed = i => oldP.map((p, j) => (j === i ? puzzle('ZZ') : p));

test('changing a played Sorted puzzle is a problem', () => {
  assert.equal(checkPuzzles(oldP, changed(1), launch, today).length, 1);
});

test("changing today's or tomorrow's Sorted puzzle is a problem", () => {
  assert.equal(checkPuzzles(oldP, changed(2), launch, today).length, 1);
  assert.equal(checkPuzzles(oldP, changed(3), launch, today).length, 1);
});

test('changing a later Sorted puzzle is allowed', () => {
  assert.deepEqual(checkPuzzles(oldP, changed(4), launch, today), []);
});

test('shortening the Sorted list is a problem, appending is not', () => {
  assert.equal(checkPuzzles(oldP, oldP.slice(0, -1), launch, today).length, 1);
  assert.deepEqual(checkPuzzles(oldP, [...oldP, puzzle('A6')], launch, today), []);
});

test('before Sorted launches anything goes', () => {
  assert.deepEqual(checkPuzzles(oldP, [puzzle('ZZ')], launch, '2027-01-03'), []);
});

import { checkFirstLaunch } from '../tools/answers-guard.mjs';

test('a first Sorted deploy cannot launch in the past', () => {
  assert.deepEqual(checkFirstLaunch('2026-12-21', '2026-12-21'), []);
  assert.deepEqual(checkFirstLaunch('2026-12-28', '2026-12-21'), []);
  const [problem] = checkFirstLaunch('2026-12-21', '2026-12-23');
  assert.match(problem, /SORTED_LAUNCH is 2026-12-21, before today \(2026-12-23\)/);
});

// ---- the early start (21 to 14 December 2026) ----

import { checkEarlyStart } from '../tools/answers-guard.mjs';

test('the launch date may move once, from 21 to 14 December 2026', () => {
  assert.deepEqual(checkLaunch('2026-12-21', '2026-12-14', '2026-12-22'), []);
  assert.equal(checkLaunch('2026-12-21', '2026-12-13', '2026-12-22').length, 1);
  assert.equal(checkLaunch('2026-12-14', '2026-12-07', '2026-12-22').length, 1);
  assert.equal(checkLaunch('2026-12-14', '2026-12-21', '2026-12-22').length, 1);
});

test('the early start only adds seven puzzles at the front', () => {
  const early = ['E1', 'E2', 'E3', 'E4', 'E5', 'E6', 'E7'].map(puzzle);
  assert.deepEqual(checkEarlyStart(oldP, [...early, ...oldP]), []);
  assert.equal(checkEarlyStart(oldP, [...early.slice(1), ...oldP]).length, 1);
  assert.equal(checkEarlyStart(oldP, [...early, ...changed(4)]).length, 1);
});
