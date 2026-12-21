// Fails if a change to the Five Letters answer list would alter a puzzle that
// has already been played. CI runs it on pull requests against the base
// branch's list:
//
//   node tools/answers-guard.mjs <old answers.js> <new answers.js>
//
// Before LAUNCH_DATE the list may change freely.

import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { LAUNCH_DATE, puzzleNumber, ukDate } from '../site/shared/day.js';

/** Problems with replacing `oldList` by `newList` on `today`; empty if none. */
export function checkAnswers(oldList, newList, launch, today) {
  if (today < launch) return [];
  const problems = [];
  const played = Math.min(puzzleNumber(today, launch), oldList.length);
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

async function load(path) {
  return (await import(pathToFileURL(resolve(path)).href)).ANSWERS;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [oldPath, newPath] = process.argv.slice(2);
  if (!oldPath || !newPath) {
    console.error('Usage: node tools/answers-guard.mjs <old answers.js> <new answers.js>');
    process.exit(2);
  }
  const problems = checkAnswers(await load(oldPath), await load(newPath), LAUNCH_DATE, ukDate(new Date()));
  for (const p of problems) console.error(p);
  process.exit(problems.length ? 1 : 0);
}
