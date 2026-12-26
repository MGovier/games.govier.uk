import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  puzzleFor, start, isDone, blocked, extend, rewindTo, dragOver, tap, press, hint, isRewind, validPath, shareText, place, textOf,
} from '../site/one-line/logic.js';
import { clock } from '../site/shared/clock.js';

const CELLS = 36;

// A zigzag: 0..5, then 11..6, and so on. Numbers at 0, 11 and the end, 30.
const zigzag = Array.from({ length: CELLS }, (_, i) => (Math.floor(i / 6) % 2 ? Math.floor(i / 6) * 6 + 5 - (i % 6) : i));
const P = { level: 1, size: 6, dots: [0, 11, 30], bridges: [], path: zigzag };

test('puzzleFor decodes the schedule', () => {
  const p = puzzleFor(1);
  assert.equal(p.path.length, CELLS);
  assert.equal(p.dots[0], p.path[0]);
  for (const n of [0, -1, 1.5, 1e6]) assert.equal(puzzleFor(n), null);
});

test('the line goes one square at a time, never diagonally or round an edge', () => {
  assert.equal(blocked(P, [0], 1), '');
  assert.equal(blocked(P, [0], 6), '');
  assert.ok(blocked(P, [0], 7));
  assert.ok(blocked(P, [0], 2));
  assert.ok(blocked({ ...P, dots: [5, 30] }, [5], 6)); // end of row 1 to start of row 2
});

test('the line cannot cross itself or take numbers out of order', () => {
  assert.match(blocked(P, [0, 1, 7, 6], 0), /cross/);
  assert.match(blocked({ ...P, dots: [0, 11, 1] }, [0], 1), /Go to 2 first/);
  assert.equal(blocked(P, zigzag.slice(0, 6), 11), '');
});

test('reaching the last number early is allowed, but nothing goes past it', () => {
  const early = { ...P, dots: [0, 1] };
  const { path, why } = extend(early, [0], 1);
  assert.equal(why, '');
  assert.equal(isDone(early, path), false);
  assert.match(blocked(early, path, 2), /squares are left/);
});

test('moves never change the path they are given', () => {
  const path = Object.freeze([0, 1, 2]);
  extend(P, path, 3);
  dragOver(P, path, 1);
  tap(P, path, 5);
  hint(P, path);
  assert.deepEqual(rewindTo(path, 0), [0]);
  assert.equal(rewindTo(path, 2), path);
  assert.equal(rewindTo(path, 30), path);
});

test('dragging extends, rubs out the last squares and leaves older ones', () => {
  assert.deepEqual(dragOver(P, [0, 1], 2).path, [0, 1, 2]);
  assert.deepEqual(dragOver(P, [0, 1, 2], 1).path, [0, 1]);
  const loop = [0, 1, 7, 6];
  assert.deepEqual(dragOver(P, loop, 0).path, loop);
  assert.deepEqual(dragOver(P, [0], 3).path, [0]);
});

test('a diagonal drag goes round by the open corner, or not at all', () => {
  assert.deepEqual(dragOver(P, [0], 7).path, [0, 1, 7]);
  assert.deepEqual(dragOver({ ...P, dots: [0, 30, 1] }, [0], 7).path, [0, 6, 7]);
  assert.deepEqual(dragOver({ ...P, dots: [0, 30, 1, 6] }, [0], 7).path, [0]);
});

test('a tap runs straight on until stopped, or goes back', () => {
  assert.deepEqual(tap(P, [0], 4).path, [0, 1, 2, 3, 4]);
  assert.deepEqual(tap(P, [0], 24).path, [0, 6, 12, 18, 24]);
  const stopped = tap({ ...P, dots: [0, 30, 3] }, [0], 5);
  assert.deepEqual(stopped.path, [0, 1, 2]);
  assert.match(stopped.why, /Go to 2 first/);
  assert.deepEqual(tap(P, [0, 1, 2, 3], 1).path, [0, 1]);
  assert.ok(tap(P, [0], 8).why);
});

test('keys draw, go back and stop at the edge; others are left alone', () => {
  assert.deepEqual(press(P, [0], 'ArrowRight').path, [0, 1]);
  assert.deepEqual(press(P, [0, 1], 'ArrowLeft').path, [0]);
  assert.deepEqual(press(P, [0, 1], 'Backspace').path, [0]);
  assert.deepEqual(press(P, [0], 'Backspace').path, [0]);
  assert.deepEqual(press(P, [0], 'ArrowUp').path, [0]);
  assert.equal(press(P, [0], 'Tab'), null);
  assert.equal(press(P, [0], 'toString'), null);
});

test('hints go back to the last right square, else add one', () => {
  assert.deepEqual(hint(P, [0, 1, 7]), { path: [0, 1], wrong: true });
  assert.deepEqual(hint(P, [0, 1]), { path: [0, 1, 2], wrong: false });
  let path = start(P);
  while (!isDone(P, path)) ({ path } = hint(P, path));
  assert.deepEqual(path, zigzag);
});

test('only losing squares counts as a rewind', () => {
  assert.equal(isRewind([0, 1], [0, 1, 2]), false);
  assert.equal(isRewind([0, 1], [0]), true);
  assert.equal(isRewind([0, 1], [0, 6]), true);
});

test('validPath keeps the valid start of what was saved', () => {
  assert.deepEqual(validPath(P, zigzag), zigzag);
  assert.deepEqual(validPath(P, [0, 1, 9, 2]), [0, 1]);
  assert.deepEqual(validPath(P, [0, 1, 'x']), [0, 1]);
  assert.deepEqual(validPath(P, [0, -1]), [0]);
  for (const bad of [null, 'junk', [], [3, 4], {}]) assert.deepEqual(validPath(P, bad), [0]);
});

test('clock and share text', () => {
  assert.equal(clock(0), '0:00');
  assert.equal(clock(65999), '1:05');
  assert.equal(clock(3600000), '60:00');
  assert.equal(shareText(3, { puzzle: { level: 3, bridges: [] }, ms: 83000, rewinds: 1, hints: 0 }),
    'One Line #3 · Hard\n⏱️ 1:23 · 1 rewind · no hints\ngames.govier.uk');
});

// A bridge at 7. The line goes over it along the row, round, and back up the column.
const B = { level: 2, size: 6, dots: [6, 30], bridges: [7], path: [] };
const LOOP = [6, 7, 8, 14, 13];

test('a bridge is crossed straight, once each way', () => {
  assert.match(blocked(B, [6, 7], 1), /straight/);
  assert.match(blocked(B, [6, 7], 13), /straight/);
  assert.equal(blocked(B, [6, 7], 8), '');
  assert.equal(blocked(B, LOOP, 7), '');
  assert.match(blocked(B, [...LOOP, 7], 8), /straight/);
  assert.equal(blocked(B, [...LOOP, 7], 1), '');
  assert.match(blocked(B, [6, 7, 8], 7), /cross/); // straight back the way it came
  assert.match(blocked(B, [...LOOP, 7, 1], 7), /cross/); // a third time
  assert.match(blocked({ ...B, bridges: [] }, LOOP, 7), /cross/);
});

test('drags, taps and keys go over a bridge a second time', () => {
  assert.deepEqual(dragOver(B, LOOP, 7).path, [...LOOP, 7]);
  assert.deepEqual(tap(B, LOOP, 7).path, [...LOOP, 7]);
  assert.deepEqual(tap(B, LOOP, 1).path, [...LOOP, 7, 1]);
  assert.deepEqual(press(B, LOOP, 'ArrowUp').path, [...LOOP, 7]);
  assert.deepEqual(dragOver(B, [6, 7], 1).path, [6, 7]);
});

test('going back to a bridge goes to the last time over it', () => {
  const twice = [...LOOP, 7, 1];
  assert.deepEqual(tap(B, twice, 7).path, [...LOOP, 7]);
  assert.deepEqual(dragOver(B, twice, 7).path, [...LOOP, 7]);
  assert.deepEqual(press(B, twice, 'ArrowDown').path, [...LOOP, 7]);
  assert.deepEqual(tap(B, [6, 7, 8], 7).path, [6, 7]);
  assert.deepEqual(tap(B, [6, 7, 8, 14], 7).path, [6, 7]);
});

test('a bridge puzzle is only done when its bridges are crossed twice', () => {
  const p = puzzleFor(18);
  assert.equal(p.path.length, p.size ** 2 + p.bridges.length);
  assert.ok(isDone(p, p.path));
  assert.equal(isDone(p, p.path.slice(0, -1)), false);
  let path = start(p);
  while (!isDone(p, path)) ({ path } = hint(p, path));
  assert.deepEqual(path, p.path);
  assert.match(shareText(18, { puzzle: p, ms: 0, rewinds: 0, hints: 0 }), /Bridges/);
});

test('a bigger grid keeps its own edges, squares and length', () => {
  const p = { level: 3, size: 7, dots: [0, 48], bridges: [], path: [] };
  assert.deepEqual(tap(p, [0], 6).path, [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(press(p, [0], 'ArrowDown').path, [0, 7]);
  assert.ok(blocked({ ...p, dots: [6, 48] }, [6], 7));
  const snake = Array.from({ length: 49 }, (_, i) => (Math.floor(i / 7) % 2 ? Math.floor(i / 7) * 7 + 6 - (i % 7) : i));
  assert.ok(isDone(p, validPath(p, snake)));
  assert.equal(place(p, 48), 'row 7, column 7');
  assert.equal(textOf([0, 10, 35, 36, 48]), '0azAM');
});
