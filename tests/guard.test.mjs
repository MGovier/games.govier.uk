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
