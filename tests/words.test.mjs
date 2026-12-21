import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANSWERS } from '../site/five-letters/words/answers.js';
import { GUESSES } from '../site/five-letters/words/guesses.js';

const excluded = readFileSync(new URL('../tools/wordlists/answers-exclude.txt', import.meta.url), 'utf8')
  .split('\n').map(l => l.replace(/#.*/, '').trim()).filter(Boolean);

test('every answer is five lowercase letters', () => {
  for (const w of ANSWERS) assert.match(w, /^[a-z]{5}$/);
});

test('no answer repeats', () => {
  assert.equal(new Set(ANSWERS).size, ANSWERS.length);
});

test('at least five years of answers', () => {
  assert.ok(ANSWERS.length >= 1830, `only ${ANSWERS.length} answers`);
});

test('every answer is a valid guess', () => {
  for (const w of ANSWERS) assert.ok(GUESSES.has(w), w);
});

test('the guess list is generous', () => {
  assert.ok(GUESSES.size > 10000, `only ${GUESSES.size} guesses`);
});

test('no excluded word is an answer', () => {
  const answers = new Set(ANSWERS);
  for (const w of excluded) assert.ok(!answers.has(w), w);
});

test('British and American spellings are both accepted', () => {
  for (const w of ['fibre', 'fiber', 'sabre', 'saber', 'humor', 'honor']) assert.ok(GUESSES.has(w), w);
});
