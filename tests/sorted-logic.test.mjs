import { test } from 'node:test';
import assert from 'node:assert/strict';
import { schedule } from '../site/sorted/schedule.js';
import { loadAll, sortedPuzzles } from '../tools/puzzles/lists.mjs';
import {
  MAX_MISTAKES, LEVEL_NAMES, EMOJI, WIN_MESSAGES,
  puzzleFor, startOrder, shuffled, sameSet, groupOf, newGame, submit, toggle, remaining, shareText,
} from '../site/sorted/logic.js';

const PUZZLES = await sortedPuzzles();
await loadAll(schedule);

const P = {
  groups: [
    { level: 1, field: 'places', theme: 'Tube stations', tiles: ['TEMPLE', 'OVAL', 'MONUMENT', 'BANK'] },
    { level: 2, field: 'games', theme: 'MMO slang', tiles: ['TANK', 'AGGRO', 'RAID', 'WIPE'] },
    { level: 3, field: 'sport', theme: 'Pool and snooker terms', tiles: ['BREAK', 'KISS', 'PLANT', 'RACK'] },
    { level: 4, field: 'wordplay', theme: '___ cake', tiles: ['ANGEL', 'POUND', 'CUP', 'FISH'] },
  ],
  notes: 'fixture',
};
const [TUBE, MMO, POOL, CAKE] = P.groups.map(g => g.tiles);
const ONE_AWAY = ['TEMPLE', 'OVAL', 'MONUMENT', 'ANGEL'];
const WRONG = ['TEMPLE', 'OVAL', 'TANK', 'AGGRO'];

function play(guesses) {
  let game = newGame(P);
  const events = [];
  for (const g of guesses) {
    const r = submit(game, g);
    game = r.game;
    events.push(r.event);
  }
  return { game, events };
}

test('constants', () => {
  assert.equal(MAX_MISTAKES, 4);
  assert.deepEqual(LEVEL_NAMES, ['mild', 'warm', 'hot', 'devious']);
  assert.deepEqual(EMOJI, ['🟨', '🟧', '🟥', '🟪']);
  assert.equal(WIN_MESSAGES.length, 4);
});

test('puzzleFor never wraps', () => {
  assert.equal(puzzleFor(0), null);
  assert.equal(puzzleFor(-3), null);
  assert.equal(puzzleFor(PUZZLES.length + 1), null);
  assert.equal(puzzleFor(1), PUZZLES[0]);
});

test('startOrder is a fixed permutation with no group in a row', () => {
  const all = P.groups.flatMap(g => g.tiles);
  for (let n = 1; n <= 200; n++) {
    const order = startOrder(P, n);
    assert.deepEqual(startOrder(P, n), order);
    assert.deepEqual([...order].sort(), [...all].sort());
    for (let r = 0; r < 16; r += 4) {
      for (const g of P.groups) assert.ok(!sameSet(order.slice(r, r + 4), g.tiles), `n=${n} row ${r / 4}`);
    }
  }
  assert.notDeepEqual(startOrder(P, 1), startOrder(P, 2));
});

test('shuffled keeps the tiles', () => {
  const t = ['A', 'B', 'C', 'D', 'E'];
  assert.deepEqual([...shuffled(t)].sort(), t);
});

test('sameSet ignores order', () => {
  assert.ok(sameSet(['A', 'B'], ['B', 'A']));
  assert.ok(!sameSet(['A', 'B'], ['A', 'C']));
  assert.ok(!sameSet(['A'], ['A', 'B']));
});

test('groupOf finds the group index', () => {
  assert.equal(groupOf(P, 'RAID'), 1);
  assert.equal(groupOf(P, 'FISH'), 3);
  assert.equal(groupOf(P, 'NOPE'), -1);
});

test('a correct group is solved', () => {
  const { game, events } = play([[...POOL].reverse()]);
  assert.deepEqual(events, ['solved']);
  assert.deepEqual(game.solved, [2]);
  assert.equal(game.mistakes, 0);
  assert.equal(game.status, 'playing');
  assert.equal(remaining(game).length, 12);
  assert.ok(!remaining(game).includes('KISS'));
});

test('three of a group is one away, two and two is wrong', () => {
  const { game, events } = play([ONE_AWAY, WRONG]);
  assert.deepEqual(events, ['one-away', 'wrong']);
  assert.equal(game.mistakes, 2);
});

test('the same wrong set in another order is a repeat and costs nothing', () => {
  let { game } = play([WRONG]);
  const r = submit(game, [...WRONG].reverse());
  assert.equal(r.event, 'repeat');
  assert.equal(r.game, game);
  assert.equal(r.game.mistakes, 1);
  assert.equal(r.game.guesses.length, 1);
});

test('four groups win', () => {
  const { game, events } = play([TUBE, MMO, POOL, CAKE]);
  assert.deepEqual(events, ['solved', 'solved', 'solved', 'won']);
  assert.equal(game.status, 'won');
});

test('four mistakes lose, and a finished game takes no more guesses', () => {
  const wrongs = [WRONG, ONE_AWAY, ['TANK', 'KISS', 'CUP', 'BANK'], ['RAID', 'RACK', 'FISH', 'OVAL']];
  const { game, events } = play(wrongs);
  assert.deepEqual(events, ['wrong', 'one-away', 'wrong', 'lost']);
  assert.equal(game.status, 'lost');
  assert.equal(submit(game, TUBE).event, null);
  const won = play([TUBE, MMO, POOL, CAKE]).game;
  assert.equal(submit(won, WRONG).event, null);
});

test('invalid selections are ignored', () => {
  const game = newGame(P);
  assert.equal(submit(game, ['TEMPLE', 'OVAL', 'BANK']).event, null);
  assert.equal(submit(game, ['TEMPLE', 'TEMPLE', 'OVAL', 'BANK']).event, null);
  assert.equal(submit(game, ['TEMPLE', 'OVAL', 'BANK', 'NOPE']).event, null);
  const after = submit(game, TUBE).game;
  assert.equal(submit(after, ['TEMPLE', 'TANK', 'AGGRO', 'RAID']).event, null);
});

test('toggle adds and removes up to four', () => {
  assert.deepEqual(toggle([], 'A'), ['A']);
  assert.deepEqual(toggle(['A'], 'A'), []);
  assert.deepEqual(toggle(['A', 'B', 'C', 'D'], 'E'), ['A', 'B', 'C', 'D']);
  assert.deepEqual(toggle(['A', 'B', 'C', 'D'], 'B'), ['A', 'C', 'D']);
});

test('newGame replays saved guesses', () => {
  const guesses = [WRONG, TUBE, ['TANK', 'AGGRO', 'RAID', 'BREAK'], MMO];
  const stepped = play(guesses).game;
  const replayed = newGame(P, guesses);
  assert.deepEqual(
    { s: replayed.solved, m: replayed.mistakes, st: replayed.status, g: replayed.guesses },
    { s: stepped.solved, m: stepped.mistakes, st: stepped.status, g: stepped.guesses },
  );
});

test('shareText for a win with one mistake', () => {
  const g = play([TUBE, ['TANK', 'BREAK', 'AGGRO', 'RAID'], MMO, POOL, CAKE]).game;
  assert.equal(shareText(12, g), [
    'Sorted #12 · 1 mistake', '🟨🟨🟨🟨', '🟧🟥🟧🟧', '🟧🟧🟧🟧', '🟥🟥🟥🟥', '🟪🟪🟪🟪', 'games.govier.uk',
  ].join('\n'));
});

test('shareText headers', () => {
  assert.match(shareText(3, play([TUBE, MMO, POOL, CAKE]).game), /^Sorted #3 · no mistakes\n/);
  assert.match(shareText(3, play([WRONG, ONE_AWAY, TUBE, MMO, POOL, CAKE]).game), /^Sorted #3 · 2 mistakes\n/);
  const lost = play([WRONG, ONE_AWAY, ['TANK', 'KISS', 'CUP', 'BANK'], ['RAID', 'RACK', 'FISH', 'OVAL']]).game;
  assert.match(shareText(3, lost), /^Sorted #3 · Stumped\n/);
});
