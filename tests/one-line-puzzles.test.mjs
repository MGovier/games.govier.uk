import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES, ONE_LINE_LAUNCH } from '../site/one-line/puzzles.js';
import { addDays } from '../site/shared/day.js';
import { puzzleFor, validPath } from '../site/one-line/logic.js';
import { grade, neighbours, solutions } from '../tools/one-line/solver.mjs';
import { levelOf, puzzle } from '../tools/one-line/generate.mjs';

const all = PUZZLES.map((_, i) => puzzleFor(i + 1));

test('every path fills the grid by the rules, from the first number to the last', () => {
  all.forEach((p, i) => {
    assert.equal(validPath(p, p.path).length, p.size ** 2 + p.bridges.length, `#${i + 1}`);
    assert.equal(p.path.at(-1), p.dots.at(-1), `#${i + 1}`);
  });
});

test('every puzzle has exactly one solution, and it is the path', () => {
  all.forEach((p, i) => assert.deepEqual(solutions(p.size, p.dots, p.bridges), [p.path], `#${i + 1}`));
});

test('every puzzle has the level its grade gives', () => {
  all.forEach((p, i) => assert.equal(levelOf(grade(p.size, p.dots, p.bridges), i + 1), p.level, `#${i + 1}`));
});

test('no puzzle repeats, and each level comes up about a third of the time without bridges', () => {
  assert.equal(new Set(PUZZLES.map(p => p.dots)).size, PUZZLES.length);
  const classic = PUZZLES.filter(p => !p.bridges);
  for (const level of [1, 2, 3]) {
    const share = classic.filter(p => p.level === level).length / classic.length;
    assert.ok(share > 0.28 && share < 0.39, `level ${level}: ${share}`);
  }
});

test('the generator makes the same puzzle each time', () => {
  assert.deepEqual(puzzle(3), PUZZLES[2]);
  assert.deepEqual(puzzle(18), PUZZLES[17]);
});

test('the solver finds just what a plain search does', () => {
  const near = neighbours(4);
  function plain(dots, path = [dots[0]]) {
    if (path.length === 16) return path.at(-1) === dots.at(-1) && dots.every((d, i) => !i || path.indexOf(d) > path.indexOf(dots[i - 1])) ? 1 : 0;
    return near[path.at(-1)].filter(c => !path.includes(c)).reduce((sum, c) => sum + plain(dots, [...path, c]), 0);
  }
  for (const dots of [[0, 15], [0, 12], [0, 5, 12], [0, 10, 3], [5, 0, 15, 3], [1, 14]]) {
    assert.equal(solutions(4, dots, [], Infinity).length, plain(dots), dots.join());
  }
});

test('the solver finds just what a plain search does with a bridge', () => {
  const b = 5;
  const near = neighbours(4);
  function plain(end, path) {
    const head = path.at(-1);
    if (path.length === 17) return head === end ? 1 : 0;
    return near[head].filter(c => {
      if (head === b && c - b !== b - path.at(-2)) return false;
      if (c !== b) return !path.includes(c);
      const i = path.indexOf(b);
      return i < 0 || (path.lastIndexOf(b) === i && Math.abs(b - path[i - 1]) !== Math.abs(b - head));
    }).reduce((sum, c) => sum + plain(end, [...path, c]), 0);
  }
  for (const end of [2, 7, 8, 10, 13, 15, 1]) {
    assert.equal(solutions(4, [0, end], [b], Infinity).length, plain(end, [0]), `to ${end}`);
  }
});

test('Hard puzzles are 7 by 7 from 2026-12-31, and the rest 6 by 6', () => {
  all.forEach((p, i) => assert.equal(p.size, i >= 17 && p.level === 3 ? 7 : 6, `#${i + 1}`));
});

test('every Thursday from 2026-12-31 has bridges, and is never easy', () => {
  all.forEach((p, i) => {
    const day = addDays(ONE_LINE_LAUNCH, i);
    const thursday = day >= '2026-12-31' && new Date(`${day}T12:00:00Z`).getUTCDay() === 4;
    assert.equal(p.bridges.length > 0, thursday, day);
    if (thursday) assert.ok(p.level > 1, day);
    // Bridges are inside the grid, unnumbered and not side by side.
    for (const b of p.bridges) {
      assert.equal(neighbours(p.size)[b].length, 4, day);
      assert.ok(!p.dots.includes(b) && !neighbours(p.size)[b].some(c => p.bridges.includes(c)), day);
    }
  });
});

test('a puzzle with two solutions gets no grade', () => {
  assert.equal(grade(4, [0, 12]), null);
});
