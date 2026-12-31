// Fails if a change would alter a puzzle in any game that has
// been played, or is about to be (today and tomorrow are protected, so a change checked
// today cannot slip into a puzzle that is live by the time it merges). CI
// runs it on pull requests and on pushes to main, against the previous
// version:
//
//   node tools/answers-guard.mjs <old answers.js> <new answers.js> <old day.js>
//   node tools/answers-guard.mjs --sorted <old site/sorted> <new site/sorted>
//   node tools/answers-guard.mjs --sorted-first <new site/sorted>   (no old version yet)
//
// and the same with --one-line, --crossword, --squiggle and their -first forms.
//
// The launch date is read from the old version (day.js, or the launch
// date in the old folder), so moving it cannot reopen the list. Before launch the
// list may change freely.

import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LAUNCH_DATE, puzzleNumber, ukDate } from '../site/shared/day.js';
import { readPuzzles } from './puzzles/lists.mjs';

const PROTECTED_AHEAD = 1; // also protect tomorrow's puzzle

// The games whose puzzles and launch date are in their folder: see readPuzzles.
export const SORTED = { flag: '--sorted', name: 'Sorted', launch: 'SORTED_LAUNCH' };
export const ONE_LINE = { flag: '--one-line', name: 'One Line', launch: 'ONE_LINE_LAUNCH' };
export const CROSSWORD = { flag: '--crossword', name: 'Mini Crossword', launch: 'CROSSWORD_LAUNCH' };
export const SQUIGGLE = { flag: '--squiggle', name: 'Squiggle', launch: 'SQUIGGLE_LAUNCH' };

/** Problems with replacing `oldList` by `newList` on `today`; empty if none. */
export function checkAnswers(oldList, newList, launch, today) {
  if (today < launch) return [];
  const problems = [];
  const played = Math.min(puzzleNumber(today, launch) + PROTECTED_AHEAD, oldList.length);
  for (let i = 0; i < played; i++) {
    if (newList[i] !== oldList[i]) {
      problems.push(`Puzzle #${i + 1} has been played as "${oldList[i]}" and cannot become "${newList[i]}".`);
    }
  }
  if (newList.length < oldList.length) {
    problems.push(`The list shrank from ${oldList.length} to ${newList.length} answers. It is append-only.`);
  }
  return problems;
}

/** Problems with replacing `game`'s `oldList` by `newList` on `today`; empty if none. */
export function checkPuzzles(oldList, newList, launch, today, game = SORTED) {
  if (today < launch) return [];
  const problems = [];
  const played = Math.min(puzzleNumber(today, launch) + PROTECTED_AHEAD, oldList.length);
  for (let i = 0; i < played; i++) {
    if (JSON.stringify(newList[i]) !== JSON.stringify(oldList[i])) {
      problems.push(`${game.name} puzzle #${i + 1} has been played and cannot change.`);
    }
  }
  if (newList.length < oldList.length) {
    problems.push(`The ${game.name} list shrank from ${oldList.length} to ${newList.length} puzzles. It is append-only.`);
  }
  return problems;
}

/**
 * Problems with `game`'s first deploy, when the previous version has no
 * puzzles yet: a launch date before today would skip the first puzzles, and
 * the guard would lock them unseen from then on. The one earlier date allowed
 * is the site's own LAUNCH_DATE, for a game that joins with a past to catch up
 * on from its calendar.
 */
export function checkFirstLaunch(launch, today, game = SORTED) {
  if (launch >= today || launch === LAUNCH_DATE) return [];
  return [`${game.name}: ${game.launch} is ${launch}, before today (${today}), so players would start at puzzle #${puzzleNumber(today, launch)}. Set it to today or later, or to the site's first day, ${LAUNCH_DATE}.`];
}

/** Problems with moving the launch date from `oldLaunch` to `newLaunch`. */
export function checkLaunch(oldLaunch, newLaunch, today) {
  if (today < oldLaunch || oldLaunch === newLaunch) return [];
  return [`LAUNCH_DATE changed from ${oldLaunch} to ${newLaunch} after launch. It must never change.`];
}

async function load(path, name) {
  return (await import(pathToFileURL(resolve(path)).href))[name];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const today = ukDate(new Date());
  const usage = text => {
    console.error(`Usage: node tools/answers-guard.mjs ${text}`);
    process.exit(2);
  };
  const game = [SORTED, ONE_LINE, CROSSWORD, SQUIGGLE].find(g => [g.flag, `${g.flag}-first`].includes(args[0]));
  let problems;
  if (game && args[0] !== game.flag) {
    if (!args[1]) usage(`${args[0]} <new game folder>`);
    problems = checkFirstLaunch((await readPuzzles(args[1], game.launch)).launch, today, game);
  } else if (game) {
    const [oldPath, newPath] = args.slice(1);
    if (!oldPath || !newPath) usage(`${args[0]} <old game folder> <new game folder>`);
    const before = await readPuzzles(oldPath, game.launch);
    const after = await readPuzzles(newPath, game.launch);
    problems = [
      ...checkLaunch(before.launch, after.launch, today).map(p => `${game.name}: ${p.replace('LAUNCH_DATE', game.launch)}`),
      ...checkPuzzles(before.puzzles, after.puzzles, before.launch, today, game),
    ];
  } else {
    const [oldPath, newPath, oldDayPath] = args;
    if (!oldPath || !newPath || !oldDayPath) usage('<old answers.js> <new answers.js> <old day.js>');
    const oldLaunch = await load(oldDayPath, 'LAUNCH_DATE');
    problems = [
      ...checkLaunch(oldLaunch, LAUNCH_DATE, today),
      ...checkAnswers(await load(oldPath, 'ANSWERS'), await load(newPath, 'ANSWERS'), oldLaunch, today),
    ];
  }
  for (const p of problems) console.error(p);
  process.exit(problems.length ? 1 : 0);
}
