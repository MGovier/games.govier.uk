import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { readWords, history, fillGrids, formatEntry } from '../tools/crosswords/fill.mjs';
import { readPuzzle } from '../site/mini-crossword/logic.js';
import { PUZZLES } from '../site/mini-crossword/puzzles.js';

const text = readFileSync(new URL('../tools/crosswords/words.txt', import.meta.url), 'utf8');

test('the word list holds only words that fit, and "never" wins', () => {
  for (const [w] of readWords(text)) assert.match(w, /^[a-z]{3,5}$/);
  const words = readWords('# note\n[lively]\npizza\n[plain]\nword\n[never]\nword\nextra\n', ['extra', 'other']);
  assert.deepEqual([...words], [['pizza', 4], ['other', 0]]);
});

test('answers used lately are banned, and older ones marked down', () => {
  const last = PUZZLES[96].across[0][0].toLowerCase();
  assert.ok(history(98).banned.has(last));
  assert.ok(!history(150).banned.has(last));
  assert.ok(history(150).tired.get(last) > 0);
});

test('grids are properly filled, use the theme and avoid banned words', () => {
  // The words of puzzle #1 and a few more, so a grid is found at once.
  const words = new Map(['sob', 'tutu', 'diets', 'undo', 'eye', 'suede', 'otto', 'bus', 'tiny', 'due', 'tee', 'spa'].map(w => [w, 0]));
  const [best] = fillGrids({ words, theme: ['suede', 'otto'], banned: new Set(['spa']), ms: 1500 });
  // Either way round: a grid flipped along its diagonal is just as good.
  assert.ok(['SOB', 'DUE'].includes(best.answers[0]), best.grid.join('/'));
  assert.deepEqual(best.themed.sort(), ['otto', 'suede']);
  const entries = readPuzzle({ grid: best.grid, across: [], down: [] }).entries;
  assert.deepEqual(best.answers, entries.map(e => e.cells.map(c => best.grid.join('')[c]).join('')));
  assert.match(formatEntry(best, 1), /^ {2}\/\/ #1\n {2}\{\n {4}grid: \['##(SOB|DUE)', .*\n {4}across: \[\n {6}\['\1', ''\],/);
  assert.deepEqual(fillGrids({ words, theme: ['suede'], ms: 10 }), []);
  // Not when it would repeat another crossword.
  assert.deepEqual(fillGrids({ words, theme: ['suede', 'otto'], others: [new Set(words.keys())], ms: 300 }), []);
});
