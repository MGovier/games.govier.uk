import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../site/one-line/puzzles.js';
import { SIZE, CELLS, puzzleFor, validPath } from '../site/one-line/logic.js';
import { grade, neighbours, solutions } from '../tools/one-line/solver.mjs';
import { levelOf, puzzle } from '../tools/one-line/generate.mjs';

const all = PUZZLES.map((_, i) => puzzleFor(i + 1));

test('every path fills the grid by the rules, from the first number to the last', () => {
  all.forEach((p, i) => {
    assert.equal(validPath(p, p.path).length, CELLS, `#${i + 1}`);
    assert.equal(p.path.at(-1), p.dots.at(-1), `#${i + 1}`);
  });
});

test('every puzzle has exactly one solution, and it is the path', () => {
  all.forEach((p, i) => assert.deepEqual(solutions(SIZE, p.dots), [p.path], `#${i + 1}`));
});

test('every puzzle has the level its grade gives', () => {
  all.forEach((p, i) => assert.equal(levelOf(grade(SIZE, p.dots)), p.level, `#${i + 1}`));
});

test('no puzzle repeats, and each level comes up about a third of the time', () => {
  assert.equal(new Set(PUZZLES.map(p => p.dots)).size, PUZZLES.length);
  for (const level of [1, 2, 3]) {
    const share = PUZZLES.filter(p => p.level === level).length / PUZZLES.length;
    assert.ok(share > 0.28 && share < 0.39, `level ${level}: ${share}`);
  }
});

test('the generator makes the same puzzle each time', () => {
  assert.deepEqual(puzzle(3), PUZZLES[2]);
});

test('the solver finds just what a plain search does', () => {
  const near = neighbours(4);
  function plain(dots, path = [dots[0]]) {
    if (path.length === 16) return path.at(-1) === dots.at(-1) && dots.every((d, i) => !i || path.indexOf(d) > path.indexOf(dots[i - 1])) ? 1 : 0;
    return near[path.at(-1)].filter(c => !path.includes(c)).reduce((sum, c) => sum + plain(dots, [...path, c]), 0);
  }
  for (const dots of [[0, 15], [0, 12], [0, 5, 12], [0, 10, 3], [5, 0, 15, 3], [1, 14]]) {
    assert.equal(solutions(4, dots, Infinity).length, plain(dots), dots.join());
  }
});

test('a puzzle with two solutions gets no grade', () => {
  assert.equal(grade(4, [0, 12]), null);
});
