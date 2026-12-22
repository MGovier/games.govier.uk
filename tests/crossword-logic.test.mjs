import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  readPuzzle, puzzleFor, newLetters, isFull, isDone, wrongCells, entryAt, firstCursor, tapCell, stepEntry, arrow,
  type, rubOut, reveal, validGame, shareText,
} from '../site/mini-crossword/logic.js';
import { schedule } from '../site/mini-crossword/schedule.js';
import { loadAll } from '../tools/puzzles/lists.mjs';

await loadAll(schedule);

//   # # 1S 2O 3B
//   # 4T U  T  U
//  5D I  E  T  S
//  6U N  D  O  #
//  7E Y  E  #  #
const puzzle = readPuzzle({
  grid: ['##SOB', '#TUTU', 'DIETS', 'UNDO#', 'EYE##'],
  across: [['SOB', 'a'], ['TUTU', 'b'], ['DIETS', 'c'], ['UNDO', 'd'], ['EYE', 'e']],
  down: [['SUEDE', 'f'], ['OTTO', 'g'], ['BUS', 'h'], ['TINY', 'i'], ['DUE', 'j']],
});
const solved = puzzle.solution.map(s => s ?? '');
const game = (letters = newLetters(puzzle), revealed = []) => ({ letters, revealed });
const across = cell => ({ cell, dir: 'across' });
const down = cell => ({ cell, dir: 'down' });
const without = (...cells) => solved.map((l, c) => (cells.includes(c) ? '' : l));

test('words are numbered and matched with their clues', () => {
  assert.deepEqual(puzzle.entries.map(e => `${e.number}${e.dir[0]} ${e.answer} ${e.clue}`), [
    '1a SOB a', '4a TUTU b', '5a DIETS c', '6a UNDO d', '7a EYE e',
    '1d SUEDE f', '2d OTTO g', '3d BUS h', '4d TINY i', '5d DUE j',
  ]);
  assert.equal(puzzle.numbers[2], 1);
  assert.equal(puzzle.numbers[8], 0);
  assert.equal(puzzleFor(0), null);
});

// Six by six, as the grids are from #11.
const six = readPuzzle({
  grid: ['##CARS', '##ALOE', 'STREET', 'POTATO', 'ANON##', 'TEND##'],
  across: Array.from({ length: 6 }, () => ['', '']),
  down: Array.from({ length: 6 }, () => ['', '']),
});

test('a bigger grid is numbered, and moved around, by its own size', () => {
  assert.equal(six.size, 6);
  assert.equal(newLetters(six).length, 36);
  assert.deepEqual(six.entries.map(e => `${e.number}${e.dir[0]} ${e.cells[0]} ${e.cells.length}`), [
    '1a 2 4', '5a 8 4', '6a 12 6', '8a 18 6', '9a 24 4', '10a 30 4',
    '1d 2 6', '2d 3 6', '3d 4 4', '4d 5 4', '6d 12 4', '7d 13 4',
  ]);
  assert.deepEqual(arrow(six, down(5), 'ArrowDown'), down(11));
  assert.deepEqual(arrow(six, across(12), 'ArrowRight'), across(13));
  assert.deepEqual(arrow(six, down(23), 'ArrowDown'), down(23));
  assert.equal(puzzleFor(10).size, 5);
  assert.equal(puzzleFor(11).size, 6);
});

test('full, done and wrong', () => {
  assert.ok(isDone(puzzle, solved));
  const slip = solved.with(2, 'X');
  assert.ok(isFull(puzzle, slip) && !isDone(puzzle, slip));
  assert.deepEqual(wrongCells(puzzle, slip), [2]);
  assert.deepEqual(wrongCells(puzzle, newLetters(puzzle)), []);
});

test('the cursor starts at the first gap', () => {
  assert.deepEqual(firstCursor(puzzle, newLetters(puzzle)), across(2));
  assert.deepEqual(firstCursor(puzzle, without(12)), across(12));
  assert.deepEqual(firstCursor(puzzle, solved), across(2));
});

test('tapping moves, and tapping again turns; black squares do nothing', () => {
  assert.deepEqual(tapCell(puzzle, across(2), 8), across(8));
  assert.deepEqual(tapCell(puzzle, across(8), 8), down(8));
  assert.deepEqual(tapCell(puzzle, across(8), 0), across(8));
});

test('stepping goes through across, then down, and round', () => {
  assert.equal(entryAt(puzzle, stepEntry(puzzle, newLetters(puzzle), across(20), 1)).answer, 'SUEDE');
  assert.equal(entryAt(puzzle, stepEntry(puzzle, newLetters(puzzle), across(2), -1)).answer, 'DUE');
});

test('arrows turn first, then move and stop at the edge', () => {
  assert.deepEqual(arrow(puzzle, across(7), 'ArrowDown'), down(7));
  assert.deepEqual(arrow(puzzle, down(7), 'ArrowDown'), down(12));
  assert.deepEqual(arrow(puzzle, down(2), 'ArrowUp'), down(2));
  assert.deepEqual(arrow(puzzle, across(2), 'ArrowLeft'), across(2));
});

test('typing fills the square and goes to the next gap', () => {
  const one = type(puzzle, game(), across(2), 's');
  assert.equal(one.letters[2], 'S');
  assert.deepEqual(one.cursor, across(3));
  // Skips a square filled by a crossing word.
  assert.deepEqual(type(puzzle, game(newLetters(puzzle).with(3, 'O')), across(2), 'S').cursor, across(4));
  // Goes back for a gap earlier in the word.
  assert.deepEqual(type(puzzle, game(newLetters(puzzle).with(3, 'O')), across(4), 'B').cursor, across(2));
});

test('the end of a word goes to the next word with a gap', () => {
  assert.deepEqual(type(puzzle, game(without(4, 23, 22)), across(4), 'B').cursor, across(22));
  assert.deepEqual(type(puzzle, game(without(4)), across(4), 'B').cursor, across(4)); // finished
});

test('typing over a full word goes square by square', () => {
  const { letters, cursor } = type(puzzle, game(solved.with(2, 'X').with(20, '')), across(2), 'S');
  assert.equal(letters[2], 'S');
  assert.deepEqual(cursor, across(3));
});

test('rubbing out clears here, then steps back', () => {
  const first = rubOut(puzzle, game(newLetters(puzzle).with(2, 'S').with(3, 'O')), across(3));
  assert.equal(first.letters[3], '');
  assert.deepEqual(first.cursor, across(3));
  const second = rubOut(puzzle, game(first.letters), first.cursor);
  assert.equal(second.letters[2], '');
  assert.deepEqual(second.cursor, across(2));
});

test('a revealed square is right and cannot change', () => {
  const g = reveal(puzzle, game(newLetters(puzzle).with(2, 'X')), across(2));
  assert.equal(g.letters[2], 'S');
  assert.deepEqual(g.revealed, [2]);
  assert.equal(type(puzzle, g, across(2), 'Q').letters[2], 'S');
  assert.equal(rubOut(puzzle, g, across(2)).letters[2], 'S');
  assert.equal(rubOut(puzzle, g, across(3)).letters[2], 'S');
  assert.deepEqual(reveal(puzzle, g, across(2)).revealed, [2]);
});

test('revealing a letter moves the cursor on as typing it would', () => {
  // 2, 3 and 4 are SOB: to the next gap, then on to the next word once it is full.
  assert.deepEqual(reveal(puzzle, game(), across(2)).cursor, across(3));
  assert.deepEqual(reveal(puzzle, game(without(4, 6)), across(4)).cursor, across(6));
  const wrong = game(solved.with(3, 'X'));
  assert.deepEqual(reveal(puzzle, wrong, across(3)).letters, solved);
  assert.deepEqual(reveal(puzzle, wrong, across(3)).cursor, across(4));
});

test('bad saved games are cleaned up', () => {
  for (const bad of [null, {}, { letters: 'x', revealed: 'y' }, { letters: [1, null, '<b>'], revealed: [0, 99, 'a', 2.5] }]) {
    assert.deepEqual(validGame(puzzle, bad), game());
  }
  assert.deepEqual(validGame(puzzle, { letters: solved, revealed: [2, 2] }), game(solved, [2]));
  assert.equal(validGame(puzzle, { letters: solved.with(0, 'Z') }).letters[0], '');
});

test('the share text gives nothing away', () => {
  assert.equal(shareText(8, { ms: 83000, checks: 0, revealed: [] }), 'Mini Crossword #8\n⏱️ 1:23 · no help\ngames.govier.uk');
  assert.match(shareText(8, { ms: 83000, checks: 1, revealed: [1, 2] }), /1:23 · 1 check, 2 letters revealed/);
});
