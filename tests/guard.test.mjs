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

import { ONE_LINE } from '../tools/answers-guard.mjs';

test("a new game may start on the site's first day, but on no other past date", () => {
  assert.deepEqual(checkFirstLaunch('2026-12-14', '2026-12-23', ONE_LINE), []);
  for (const past of ['2026-12-13', '2026-12-15', '2026-12-22']) {
    assert.equal(checkFirstLaunch(past, '2026-12-23', ONE_LINE).length, 1, past);
  }
});

test('the guard covers One Line and names it', () => {
  const line = ['a', 'b', 'c', 'd', 'e'].map(path => ({ level: 1, dots: 'a', path }));
  const next = line.map((p, i) => (i === 2 ? { ...p, level: 2 } : p));
  assert.match(checkPuzzles(line, next, launch, today, ONE_LINE)[0], /^One Line puzzle #3/);
  assert.match(checkFirstLaunch('2026-12-21', '2026-12-23', ONE_LINE)[0], /^One Line: ONE_LINE_LAUNCH is/);
});

import { CROSSWORD } from '../tools/answers-guard.mjs';

test('the guard covers Mini Crossword: a played clue cannot change', () => {
  const list = ['a', 'b', 'c', 'd', 'e'].map(clue => ({ grid: ['ABC'], across: [['ABC', clue]], down: [] }));
  const next = list.map((p, i) => (i === 2 ? { ...p, across: [['ABC', 'new clue']] } : p));
  assert.match(checkPuzzles(list, next, launch, today, CROSSWORD)[0], /^Mini Crossword puzzle #3/);
  assert.deepEqual(checkFirstLaunch('2026-12-14', '2026-12-23', CROSSWORD), []);
});
