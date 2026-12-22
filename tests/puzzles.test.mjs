import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SORTED_LAUNCH } from '../site/sorted/schedule.js';
import { FIELDS, sortedPuzzles } from '../tools/puzzles/lists.mjs';

const PUZZLES = await sortedPuzzles();

const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
const TILE = /^[\p{Lu}\p{N}][\p{Lu}\p{N} '&.,!?:/-]*$/u;
const label = i => `puzzle #${i + 1}`;

test('the launch date is a date', () => {
  assert.match(SORTED_LAUNCH, /^\d{4}-\d{2}-\d{2}$/);
});

test('the first batch has at least 97 puzzles', () => {
  assert.ok(PUZZLES.length >= 97, `only ${PUZZLES.length} puzzles`);
});

test('every puzzle has four groups of four, levels 1 to 4 in order', () => {
  PUZZLES.forEach((p, i) => {
    assert.equal(p.groups.length, 4, label(i));
    assert.deepEqual(p.groups.map(g => g.level), [1, 2, 3, 4], label(i));
    for (const g of p.groups) assert.equal(g.tiles.length, 4, `${label(i)}: ${g.theme}`);
  });
});

test('fields are known and not repeated within a puzzle', () => {
  PUZZLES.forEach((p, i) => {
    const fields = p.groups.map(g => g.field);
    for (const f of fields) assert.ok(FIELDS.includes(f), `${label(i)}: ${f}`);
    assert.equal(new Set(fields).size, 4, `${label(i)}: ${fields}`);
  });
});

test('themes are short and every puzzle has notes', () => {
  PUZZLES.forEach((p, i) => {
    for (const g of p.groups) assert.ok(g.theme.length >= 1 && g.theme.length <= 40, `${label(i)}: ${g.theme}`);
    assert.ok(p.notes?.trim(), label(i));
  });
});

test('tiles are capitals and fit on a phone', () => {
  PUZZLES.forEach((p, i) => {
    for (const t of p.groups.flatMap(g => g.tiles)) {
      assert.match(t, TILE, `${label(i)}: ${t}`);
      assert.ok(t.length <= 16, `${label(i)}: ${t} is over 16 characters`);
      for (const w of t.split(' ')) assert.ok(w.length <= 10, `${label(i)}: ${w} is over 10 letters`);
    }
  });
});

test('the sixteen tiles of a puzzle are all different', () => {
  PUZZLES.forEach((p, i) => {
    const tiles = p.groups.flatMap(g => g.tiles).map(norm);
    assert.equal(new Set(tiles).size, 16, label(i));
  });
});

test('no tile comes back within 30 puzzles', () => {
  const last = new Map();
  PUZZLES.forEach((p, i) => {
    for (const t of new Set(p.groups.flatMap(g => g.tiles).map(norm))) {
      if (last.has(t)) assert.ok(i - last.get(t) >= 30, `${t} in ${label(last.get(t))} and ${label(i)}`);
      last.set(t, i);
    }
  });
});

test('no theme repeats within 14 puzzles', () => {
  const last = new Map();
  PUZZLES.forEach((p, i) => {
    for (const g of p.groups) {
      if (last.has(g.theme)) assert.ok(i - last.get(g.theme) >= 14, `${g.theme} in ${label(last.get(g.theme))} and ${label(i)}`);
      last.set(g.theme, i);
    }
  });
});

test('no field except wordplay is in more than 40% of puzzles', t => {
  // A balance across a whole batch, so it applies once the first batch of 90
  // is complete; while that batch is being written it can't hold puzzle by puzzle.
  if (PUZZLES.length < 90) return t.skip('first batch not complete');
  for (const f of FIELDS.filter(x => x !== 'wordplay')) {
    const count = PUZZLES.filter(p => p.groups.some(g => g.field === f)).length;
    assert.ok(count <= Math.max(1, PUZZLES.length * 0.4), `${f}: ${count} of ${PUZZLES.length}`);
  }
});

import { formatPuzzle } from '../tools/puzzles/review.mjs';

test('the review list shows a puzzle with its tiles and notes', () => {
  const text = formatPuzzle(PUZZLES[7], 8, '2026-12-21');
  assert.match(text, /^#8 · Monday 21 December 2026/);
  assert.match(text, /TEMPLE · OVAL · MONUMENT · BANK/);
  assert.match(text, /🟨 mild/);
  assert.match(text, /Notes: /);
});
