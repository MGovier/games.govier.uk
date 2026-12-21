// Fails if a change would alter a Five Letters puzzle that has been played,
// or is about to be (today and tomorrow are protected, so a change checked
// today cannot slip into a puzzle that is live by the time it merges). CI
// runs it on pull requests and on pushes to main, against the previous
// version:
//
//   node tools/answers-guard.mjs <old answers.js> <new answers.js> <old day.js>
//
// The launch date is read from the old day.js, so moving LAUNCH_DATE cannot
// reopen the list. Before launch the list may change freely.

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

/** Problems with moving the launch date from `oldLaunch` to `newLaunch`. */
export function checkLaunch(oldLaunch, newLaunch, today) {
  if (today < oldLaunch || oldLaunch === newLaunch) return [];
  return [`LAUNCH_DATE changed from ${oldLaunch} to ${newLaunch} after launch. It must never change.`];
}

async function load(path, name) {
  return (await import(pathToFileURL(resolve(path)).href))[name];
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [oldPath, newPath, oldDayPath] = process.argv.slice(2);
  if (!oldPath || !newPath || !oldDayPath) {
    console.error('Usage: node tools/answers-guard.mjs <old answers.js> <new answers.js> <old day.js>');
    process.exit(2);
  }
  const today = ukDate(new Date());
  const oldLaunch = await load(oldDayPath, 'LAUNCH_DATE');
  const problems = [
    ...checkLaunch(oldLaunch, LAUNCH_DATE, today),
    ...checkAnswers(await load(oldPath, 'ANSWERS'), await load(newPath, 'ANSWERS'), oldLaunch, today),
  ];
  for (const p of problems) console.error(p);
  process.exit(problems.length ? 1 : 0);
}
