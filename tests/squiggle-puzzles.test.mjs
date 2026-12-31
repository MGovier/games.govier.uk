import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crosswords, sortedPuzzles, squiggles } from '../tools/puzzles/lists.mjs';
import { CELLS, bends, diagonals, readThemes, traces } from '../tools/squiggle/themes.mjs';
import { COLUMNS, ROWS, lettersOf, spell, touching } from '../site/squiggle/logic.js';

const PUZZLES = await squiggles();
const each = fn => PUZZLES.forEach((p, i) => fn(p, `puzzle #${i + 1}`, i));

test('the first batch has at least 97 puzzles', () => {
  assert.ok(PUZZLES.length >= 97, `only ${PUZZLES.length} puzzles`);
});

test('every letter is in exactly one word, and every word is spelled along its line', () => {
  each((p, at) => {
    assert.equal(p.grid.length, ROWS, at);
    for (const row of p.grid) assert.match(row, new RegExp(`^[A-Z]{${COLUMNS}}$`), at);
    assert.deepEqual(p.words.flatMap(([, cells]) => cells).sort((a, b) => a - b), [...Array(CELLS).keys()], at);
    for (const [text, cells] of p.words) {
      assert.equal(spell(p, cells), lettersOf(text), `${at}: ${text}`);
      cells.slice(1).forEach((c, i) => assert.ok(touching(cells[i], c), `${at}: ${text}`));
    }
  });
});

test('every line bends, and none cross', () => {
  each((p, at) => {
    for (const [text, cells] of p.words) assert.ok(bends(cells) >= 2, `${at}: ${text}`);
    const all = p.words.flatMap(([, cells]) => diagonals(cells));
    assert.equal(new Set(all).size, all.length, at);
  });
});

test('no word can be traced on any squares but its own', () => {
  each((p, at) => {
    const letters = p.grid.join('');
    for (const [text, cells] of p.words) {
      for (const t of traces(letters, lettersOf(text))) assert.ok(t.every(c => cells.includes(c)), `${at}: ${text}`);
    }
  });
});

test('words are six to eight a puzzle, of 4 to 12 letters, typeset', () => {
  each((p, at) => {
    assert.ok(p.words.length >= 6 && p.words.length <= 8, at);
    for (const [text] of p.words) {
      const { length } = lettersOf(text);
      assert.ok(length >= 4 && length <= 12, `${at}: ${text}`);
      assert.match(text, /^\p{Lu}[\p{Lu} ’.!?*-]*$/u, `${at}: ${text}`);
      assert.ok(text.split(' ').every(part => lettersOf(part)), `${at}: ${text}`);
    }
  });
});

test('clues and themes are short, typeset and never repeated, and no clue holds a word', () => {
  for (const [key, most] of [['clue', 45], ['theme', 40]]) {
    const seen = new Set();
    each((p, at) => {
      assert.ok(p[key].length >= 3 && p[key].length <= most, `${at}: ${p[key]}`);
      assert.doesNotMatch(p[key], /["']|\s\s/, at);
      assert.ok(!seen.has(p[key]), `${at}: ${p[key]}`);
      seen.add(p[key]);
    });
  }
  each((p, at) => {
    const clue = ` ${p.clue.toUpperCase().replace(/[^A-Z]+/g, ' ')} `;
    for (const [text] of p.words) assert.ok(!clue.includes(` ${text.replace(/[^A-Z]+/g, ' ')} `), `${at}: ${text}`);
  });
});

test("no word comes back within 30 days, or is in the same day's Sorted or crossword", async () => {
  const [sorted, crossword] = [await sortedPuzzles(), await crosswords()];
  const last = new Map();
  each((p, at, i) => {
    const others = [...(sorted[i]?.groups ?? []).flatMap(g => g.tiles), ...[...(crossword[i]?.across ?? []), ...(crossword[i]?.down ?? [])].map(([a]) => a)].map(lettersOf);
    for (const [text] of p.words) {
      const word = lettersOf(text);
      assert.ok(!others.includes(word), `${at}: ${text} is in another game`);
      if (last.has(word)) assert.ok(i - last.get(word) >= 30, `${at}: ${text} was in #${last.get(word) + 1}`);
      last.set(word, i);
    }
  });
});

test('the puzzles are the ones in themes.txt', () => {
  const themes = readThemes();
  assert.equal(themes.length, PUZZLES.length);
  each((p, at, i) => {
    assert.deepEqual([p.clue, p.theme], [themes[i].clue, themes[i].theme], at);
    for (const [text] of p.words) assert.ok(themes[i].words.includes(text), `${at}: ${text}`);
  });
});
