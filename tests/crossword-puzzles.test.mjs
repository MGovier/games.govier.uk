import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crosswords, sortedPuzzles } from '../tools/puzzles/lists.mjs';
import { ANSWERS } from '../site/five-letters/words/answers.js';
import { readPuzzle } from '../site/mini-crossword/logic.js';
import { formatCrossword } from '../tools/puzzles/review-crosswords.mjs';

const PUZZLES = await crosswords();
const SORTED = await sortedPuzzles();
const label = i => `puzzle #${i + 1}`;
const answersOf = p => [...p.across, ...p.down].map(([a]) => a);
const each = fn => PUZZLES.forEach((p, i) => fn(p, label(i), i));

test('the first batch has at least 97 puzzles', () => {
  assert.ok(PUZZLES.length >= 97, `only ${PUZZLES.length} puzzles`);
});

test('grids are five by five up to #10 and six by six after', () => {
  each((p, at, i) => {
    const size = i < 10 ? 5 : 6;
    assert.equal(p.grid.length, size, at);
    for (const row of p.grid) assert.match(row, new RegExp(`^[A-Z#]{${size}}$`), at);
  });
});

test('every clue has the answer that is in the grid, in number order', () => {
  each((p, at) => {
    const { entries } = readPuzzle(p);
    assert.equal(entries.length, p.across.length + p.down.length, at);
    const inGrid = entries.map(e => e.cells.map(c => p.grid.join('')[c]).join(''));
    assert.deepEqual(answersOf(p), inGrid, at);
  });
});

test('every letter is in a word across and a word down, of three letters or more', () => {
  each((p, at) => {
    const { entries, solution } = readPuzzle(p);
    for (const e of entries) assert.ok(e.cells.length >= 3, `${at}: ${e.answer}`);
    solution.forEach((s, c) => {
      if (s) assert.equal(entries.filter(e => e.cells.includes(c)).length, 2, `${at}: square ${c}`);
    });
  });
});

test('no answer comes twice in a puzzle, back within five days, or more than five times', () => {
  const seen = new Map();
  each((p, at, i) => {
    for (const a of answersOf(p)) {
      const days = seen.get(a) ?? [];
      if (days.length) assert.ok(i - days.at(-1) >= 5, `${at}: ${a} was in ${label(days.at(-1))}`);
      seen.set(a, [...days, i]);
    }
  });
  // Only over the first batch: later ones may bring words back.
  for (const [a, days] of seen) assert.ok(days.filter(i => i < 97).length <= 5, `${a}: ${days.map(label)}`);
});

test('clues fit under the grid on a phone and are typeset', () => {
  each((p, at) => {
    for (const [a, clue] of [...p.across, ...p.down]) {
      assert.ok(clue.length >= 3 && clue.length <= 52, `${at}: ${a} is ${clue.length} long`);
      assert.doesNotMatch(clue, /["']|\s\s|^\s|\s$/, `${at}: ${clue}`);
      assert.ok((clue.match(/“/g) ?? []).length === (clue.match(/”/g) ?? []).length, `${at}: ${clue}`);
      if (clue.includes('_')) assert.match(clue, /^[^_]*___[^_]*$/, `${at}: ${clue}`);
    }
  });
});

test('no clue is used twice', () => {
  const seen = new Map();
  each((p, at) => {
    for (const [, clue] of [...p.across, ...p.down]) {
      assert.ok(!seen.has(clue), `${at} and ${seen.get(clue)}: ${clue}`);
      seen.set(clue, at);
    }
  });
});

test('no clue gives away an answer in its puzzle', () => {
  each((p, at) => {
    const answers = answersOf(p);
    for (const [a, clue] of [...p.across, ...p.down]) {
      for (const word of clue.toUpperCase().split(/[^\p{L}]+/u)) {
        const gives = answers.find(x => word === x || (x.length > 3 && word.startsWith(x)) || (word.length > 3 && x.startsWith(word)));
        assert.ok(!gives, `${at}: the clue for ${a} gives away ${gives}: ${clue}`);
      }
    }
  });
});

test("clues that name another entry name one that's there", () => {
  each((p, at) => {
    const names = readPuzzle(p).entries.map(e => `${e.number} ${e.dir}`);
    for (const [, clue] of [...p.across, ...p.down]) {
      for (const [ref] of clue.matchAll(/\d+ (Across|Down)/g)) assert.ok(names.includes(ref.toLowerCase()), `${at}: ${clue}`);
    }
  });
});

test("no answer is in the same day's Sorted, or in Five Letters within a day", () => {
  each((p, at, i) => {
    const tiles = (SORTED[i]?.groups ?? []).flatMap(g => g.tiles);
    const words = ANSWERS.slice(Math.max(0, i - 1), i + 2).map(w => w.toUpperCase());
    for (const a of answersOf(p)) assert.ok(!tiles.includes(a) && !words.includes(a), `${at}: ${a}`);
  });
});

test('the review list shows a crossword with its clues and answers', () => {
  const text = formatCrossword(PUZZLES[0], 1, '2026-12-14');
  assert.match(text, /^#1 · Monday 14 December 2026/);
  assert.match(text, /4\. Frothy skirt for a ballerina — TUTU/);
});
