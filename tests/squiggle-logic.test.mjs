import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  dragOver, hint, hintsIn, isDone, lengths, lettersOf, newGame, shareText, submit, tap, touching,
} from '../site/squiggle/logic.js';
import { squiggles } from '../tools/puzzles/lists.mjs';

const PUZZLE = (await squiggles())[0]; // GLADIATORS, BLIND DATE, MR BLOBBY, …
const index = text => PUZZLE.words.findIndex(([w]) => w === text);
const cellsOf = text => PUZZLE.words[index(text)][1];
const fresh = () => newGame(PUZZLE, null);

test('words lose everything but their letters, and lengths go by part', () => {
  assert.equal(lettersOf('MR BLOBBY'), 'MRBLOBBY');
  assert.equal(lettersOf('BEYONCÉ'), 'BEYONCE');
  assert.equal(lettersOf('B*WITCHED'), 'BWITCHED');
  assert.equal(lengths('MR BLOBBY'), '2, 6');
  assert.equal(lengths('NAG’S HEAD'), '4, 4');
});

test('squares touch at sides and corners, but not round the edge', () => {
  assert.ok(touching(0, 1) && touching(0, 6) && touching(0, 7) && touching(8, 1));
  assert.ok(!touching(0, 0) && !touching(5, 6) && !touching(0, 2) && !touching(0, 12));
});

test('a drag grows the line, backs up along it and never jumps or repeats', () => {
  const g = fresh();
  assert.deepEqual(dragOver(g, [], 0), [0]);
  assert.deepEqual(dragOver(g, [0, 1], 8), [0, 1, 8]);
  assert.deepEqual(dragOver(g, [0, 1, 8], 1), [0, 1]);
  assert.deepEqual(dragOver(g, [0, 1, 8, 7], 0), [0, 1, 8, 7]);
  assert.deepEqual(dragOver(g, [0, 1], 20), [0, 1]);
});

test('taps add, back up, start again and submit', () => {
  const g = fresh();
  assert.deepEqual(tap(g, [], 0), { path: [0], submit: false });
  assert.deepEqual(tap(g, [0], 0), { path: [], submit: false });
  assert.deepEqual(tap(g, [0], 1), { path: [0, 1], submit: false });
  assert.deepEqual(tap(g, [0, 1, 2], 0), { path: [0], submit: false });
  assert.deepEqual(tap(g, [0, 1], 40), { path: [40], submit: false });
  assert.deepEqual(tap(g, [0, 1, 2], 2), { path: [0, 1, 2], submit: true });
  const cells = cellsOf('GUNGE');
  assert.deepEqual(tap(g, cells.slice(0, -1), cells.at(-1)), { path: cells, submit: true }, 'completing a word submits it');
});

test('a word is found from either end, and its letters are then used up', () => {
  for (const cells of [cellsOf('GUNGE'), cellsOf('GUNGE').toReversed()]) {
    const { game, event, word } = submit(fresh(), cells);
    assert.deepEqual([event, word, game.found], ['found', index('GUNGE'), [index('GUNGE')]]);
    assert.deepEqual(dragOver(game, [], cells[0]), []);
    assert.deepEqual(tap(game, [], cells[0]), { path: [], submit: false });
    assert.equal(submit(game, cells).word, -1);
  }
});

test('misses say why, and change nothing', () => {
  const g = fresh();
  const blobby = cellsOf('MR BLOBBY').slice(2);
  assert.deepEqual(submit(g, blobby), { game: g, event: 'part', word: -1 });
  assert.equal(submit(g, blobby.toReversed()).event, 'part');
  assert.equal(submit(g, blobby.slice(0, 3)).event, 'short');
  assert.equal(submit(g, [0, 1, 2, 3]).event, 'wrong');
});

test('finding every word wins', () => {
  let game = fresh();
  const events = PUZZLE.words.map(([, cells]) => { const r = submit(game, cells); game = r.game; return r.event; });
  assert.equal(events.at(-1), 'won');
  assert.ok(events.slice(0, -1).every(e => e === 'found') && isDone(game));
  assert.equal(hint(game).word, -1);
});

test('hints show a start, then the letters, then wait for the word to be found', () => {
  const one = hint(fresh());
  assert.deepEqual([one.word, one.fresh, one.game.hinted[0]], [0, true, 1]);
  const two = hint(one.game);
  assert.deepEqual([two.word, two.fresh, two.game.hinted[0]], [0, true, 2]);
  const three = hint(two.game);
  assert.deepEqual([three.word, three.fresh, hintsIn(three.game)], [0, false, 2]);
  const found = submit(three.game, PUZZLE.words[0][1]).game;
  assert.deepEqual([hint(found).word, hintsIn(hint(found).game)], [1, 3]);
});

test('a saved game keeps only what makes sense', () => {
  const g = newGame(PUZZLE, { found: [1, 1, 99, 'x', -1, 0], hinted: [2, 7, 'a', 1] });
  assert.deepEqual(g.found, [1, 0]);
  assert.deepEqual(g.hinted, [2, 0, 0, 1, 0, 0]);
  for (const junk of [undefined, 5, { found: 'x', hinted: 3 }]) assert.deepEqual(newGame(PUZZLE, junk), fresh());
});

test('the result to share gives away no words', () => {
  const g = newGame(PUZZLE, { found: [1, 0, 2, 3, 4, 5], hinted: [1, 0, 0, 0, 0, 0] });
  assert.equal(shareText(1, g), 'Squiggle #1 · 6 words, 1 hint\n“It’s Saturday night”\n🟧💡🟥🟪🟨🟧\ngames.govier.uk');
  assert.match(shareText(1, newGame(PUZZLE, { found: g.found })), /6 words, no hints/);
});
