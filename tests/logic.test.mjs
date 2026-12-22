import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANSWERS } from '../site/five-letters/words/answers.js';
import {
  scoreGuess, keyStates, answerFor, newGame, keyFromEvent, shareText, WIN_MESSAGES,
} from '../site/five-letters/logic.js';
import { press } from '../site/five-letters/press.js';

test('scoreGuess marks greens, yellows and greys', () => {
  assert.deepEqual(scoreGuess('crane', 'spark'), ['absent', 'present', 'correct', 'absent', 'absent']);
});

test('scoreGuess gives a repeated letter only as many yellows as the answer has', () => {
  assert.deepEqual(scoreGuess('speed', 'abide'), ['absent', 'absent', 'present', 'absent', 'present']);
  assert.deepEqual(scoreGuess('babes', 'abbey'), ['present', 'present', 'correct', 'correct', 'absent']);
  assert.deepEqual(scoreGuess('bobby', 'abbey'), ['present', 'absent', 'correct', 'absent', 'correct']);
});

test('keyStates keeps the best mark for each letter', () => {
  const keys = keyStates(['crane', 'spark'], 'spark');
  assert.equal(keys.get('r'), 'correct');
  assert.equal(keys.get('c'), 'absent');
  assert.equal(keys.get('s'), 'correct');
  assert.equal(keys.has('z'), false);
});

test('answerFor follows the schedule and wraps when it runs out', () => {
  assert.equal(answerFor(1), ANSWERS[0]);
  assert.equal(answerFor(2), ANSWERS[1]);
  assert.equal(answerFor(ANSWERS.length + 1), ANSWERS[0]);
});

function typeWord(game, word) {
  for (const ch of word) game = press(game, ch).game;
  return game;
}

test('typing accepts capitals and stops at five letters', () => {
  let r = press(newGame('spark'), 'S');
  assert.equal(r.event, 'typed');
  assert.equal(r.game.current, 's');
  let g = typeWord(r.game, 'park');
  r = press(g, 'x');
  assert.equal(r.event, null);
  assert.equal(r.game.current, 'spark');
});

test('Backspace deletes, and does nothing on an empty row', () => {
  const g = typeWord(newGame('spark'), 'ab');
  const r = press(g, 'Backspace');
  assert.equal(r.event, 'deleted');
  assert.equal(r.game.current, 'a');
  assert.equal(press(newGame('spark'), 'Backspace').event, null);
});

test('Enter on a short row or a non-word uses no guess', () => {
  const short = typeWord(newGame('spark'), 'spar');
  let r = press(short, 'Enter');
  assert.equal(r.event, 'too-short');
  assert.deepEqual(r.game, short);
  const nonsense = typeWord(newGame('spark'), 'zzzzz');
  r = press(nonsense, 'Enter');
  assert.equal(r.event, 'not-a-word');
  assert.equal(r.game.current, 'zzzzz');
  assert.deepEqual(r.game.guesses, []);
});

test('a valid wrong guess is recorded and clears the row', () => {
  const r = press(typeWord(newGame('spark'), 'crane'), 'Enter');
  assert.equal(r.event, 'guessed');
  assert.deepEqual(r.game.guesses, ['crane']);
  assert.equal(r.game.current, '');
  assert.equal(r.game.status, 'playing');
});

test('guessing the answer wins, and later keys change nothing', () => {
  const r = press(typeWord(newGame('spark'), 'spark'), 'Enter');
  assert.equal(r.event, 'won');
  assert.equal(r.game.status, 'won');
  for (const key of ['a', 'Enter', 'Backspace']) {
    const after = press(r.game, key);
    assert.equal(after.event, null);
    assert.deepEqual(after.game, r.game);
  }
});

test('six wrong guesses lose', () => {
  let g = newGame('spark');
  let event;
  for (const w of ['crane', 'moist', 'blond', 'fudge', 'witch', 'lucky']) {
    ({ game: g, event } = press(typeWord(g, w), 'Enter'));
  }
  assert.equal(event, 'lost');
  assert.equal(g.status, 'lost');
  assert.equal(press(g, 'a').event, null);
});

test('press does not change the game it is given', () => {
  const g = newGame('spark');
  press(g, 'a');
  assert.equal(g.current, '');
});

test('newGame restores status from saved guesses', () => {
  assert.equal(newGame('spark', ['crane', 'spark']).status, 'won');
  assert.equal(newGame('spark', ['crane']).status, 'playing');
  assert.equal(newGame('spark', ['crane', 'moist', 'blond', 'fudge', 'witch', 'lucky']).status, 'lost');
});

test('keyFromEvent ignores shortcuts and non-letters', () => {
  assert.equal(keyFromEvent({ key: 'r', metaKey: true }), null);
  assert.equal(keyFromEvent({ key: 'c', ctrlKey: true }), null);
  assert.equal(keyFromEvent({ key: 'a', altKey: true }), null);
  assert.equal(keyFromEvent({ key: '1' }), null);
  assert.equal(keyFromEvent({ key: 'é' }), null);
  assert.equal(keyFromEvent({ key: 'Shift' }), null);
});

test('keyFromEvent passes letters, Enter and Backspace', () => {
  assert.equal(keyFromEvent({ key: 'A' }), 'a');
  assert.equal(keyFromEvent({ key: 'Enter' }), 'Enter');
  assert.equal(keyFromEvent({ key: 'Backspace' }), 'Backspace');
});

test('shareText for a win', () => {
  assert.equal(
    shareText(12, newGame('spark', ['crane', 'spark'])),
    'Five Letters #12 2/6\n⬜🟨🟩⬜⬜\n🟩🟩🟩🟩🟩\ngames.govier.uk',
  );
});

test('shareText for a loss shows X/6', () => {
  const g = newGame('spark', ['crane', 'moist', 'blond', 'fudge', 'witch', 'lucky']);
  assert.match(shareText(3, g), /^Five Letters #3 X\/6\n/);
  assert.equal(shareText(3, g).split('\n').length, 8);
});

test('there is a win message for every guess count', () => {
  assert.equal(WIN_MESSAGES.length, 6);
});

test('Enter on a focused link or button is left to the browser', () => {
  const focused = { closest: () => ({ matches: sel => sel === ':focus-visible' }) };
  const clicked = { closest: () => ({ matches: () => false }) };
  const page = { closest: () => null };
  assert.equal(keyFromEvent({ key: 'Enter', target: focused }), null);
  assert.equal(keyFromEvent({ key: 'Enter', target: clicked }), 'Enter');
  assert.equal(keyFromEvent({ key: 'Enter', target: page }), 'Enter');
  assert.equal(keyFromEvent({ key: 'a', target: focused }), 'a');
});
