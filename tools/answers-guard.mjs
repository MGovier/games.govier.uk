// Fails if a change would alter a Five Letters or Sorted puzzle that has
// been played, or is about to be (today and tomorrow are protected, so a change checked
// today cannot slip into a puzzle that is live by the time it merges). CI
// runs it on pull requests and on pushes to main, against the previous
// version:
//
//   node tools/answers-guard.mjs <old answers.js> <new answers.js> <old day.js>
//   node tools/answers-guard.mjs --sorted <old puzzles.js> <new puzzles.js>
//   node tools/answers-guard.mjs --sorted-first <new puzzles.js>   (no old version yet)
//
// The launch date is read from the old version (day.js, or SORTED_LAUNCH in
// the old puzzles.js), so moving it cannot reopen the list. Before launch the
// list may change freely.

import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LAUNCH_DATE, puzzleNumber, ukDate } from '../site/shared/day.js';

const PROTECTED_AHEAD = 1; // also protect tomorrow's puzzle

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

/** Problems with replacing Sorted's `oldList` by `newList` on `today`; empty if none. */
export function checkPuzzles(oldList, newList, launch, today) {
  if (today < launch) return [];
  const problems = [];
  const played = Math.min(puzzleNumber(today, launch) + PROTECTED_AHEAD, oldList.length);
  for (let i = 0; i < played; i++) {
    if (JSON.stringify(newList[i]) !== JSON.stringify(oldList[i])) {
      problems.push(`Sorted puzzle #${i + 1} has been played and cannot change.`);
    }
  }
  if (newList.length < oldList.length) {
    problems.push(`The Sorted list shrank from ${oldList.length} to ${newList.length} puzzles. It is append-only.`);
  }
  return problems;
}

/**
 * Problems with Sorted's first deploy, when the previous version has no
 * puzzles yet: a launch date before today would skip the first puzzles, and
 * the guard would lock them unseen from then on.
 */
export function checkFirstLaunch(launch, today) {
  if (launch >= today) return [];
  return [`Sorted: SORTED_LAUNCH is ${launch}, before today (${today}), so players would start at puzzle #${puzzleNumber(today, launch)}. Set it to today or later.`];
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
  let problems;
  if (args[0] === '--sorted-first') {
    if (!args[1]) {
      console.error('Usage: node tools/answers-guard.mjs --sorted-first <new puzzles.js>');
      process.exit(2);
    }
    problems = checkFirstLaunch(await load(args[1], 'SORTED_LAUNCH'), today);
  } else if (args[0] === '--sorted') {
    const [oldPath, newPath] = args.slice(1);
    if (!oldPath || !newPath) {
      console.error('Usage: node tools/answers-guard.mjs --sorted <old puzzles.js> <new puzzles.js>');
      process.exit(2);
    }
    const oldLaunch = await load(oldPath, 'SORTED_LAUNCH');
    problems = [
      ...checkLaunch(oldLaunch, await load(newPath, 'SORTED_LAUNCH'), today).map(p => `Sorted: ${p.replace('LAUNCH_DATE', 'SORTED_LAUNCH')}`),
      ...checkPuzzles(await load(oldPath, 'PUZZLES'), await load(newPath, 'PUZZLES'), oldLaunch, today),
    ];
  } else {
    const [oldPath, newPath, oldDayPath] = args;
    if (!oldPath || !newPath || !oldDayPath) {
      console.error('Usage: node tools/answers-guard.mjs <old answers.js> <new answers.js> <old day.js>');
      process.exit(2);
    }
    const oldLaunch = await load(oldDayPath, 'LAUNCH_DATE');
    problems = [
      ...checkLaunch(oldLaunch, LAUNCH_DATE, today),
      ...checkAnswers(await load(oldPath, 'ANSWERS'), await load(newPath, 'ANSWERS'), oldLaunch, today),
    ];
  }
  for (const p of problems) console.error(p);
  process.exit(problems.length ? 1 : 0);
}
