// Reads a game's whole list of puzzles, for the tools and tests. The site
// itself loads only the months it needs.

import { existsSync, readdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { addDays, monthOf, puzzleNumber } from '../../site/shared/day.js';

// What each Sorted group is about.
export const FIELDS = ['games', 'tech', 'tv', 'internet', 'music', 'sport', 'places', 'food', 'nature', 'wordplay', 'other'];

const load = path => import(pathToFileURL(resolve(path)).href);

/**
 * The game in folder `dir` as { launch, puzzles }, with every puzzle in order.
 * `launchName` is the name its launch date is exported under. The puzzles are
 * either in one puzzles.js or in puzzles/, a file for each month. Throws if a
 * month is missing, spare or has the wrong number of days.
 */
export async function readPuzzles(dir, launchName) {
  if (existsSync(join(dir, 'puzzles.js'))) {
    const m = await load(join(dir, 'puzzles.js'));
    return { launch: m[launchName], puzzles: m.PUZZLES };
  }
  const { [launchName]: launch, schedule } = await load(join(dir, 'schedule.js'));
  const { last } = schedule;
  const days = new Map(); // month to how many puzzles it should have
  for (let day = launch; day <= last; day = addDays(day, 1)) days.set(monthOf(day), (days.get(monthOf(day)) ?? 0) + 1);

  const files = readdirSync(join(dir, 'puzzles')).sort();
  const wanted = [...days.keys()].map(month => `${month}.js`);
  const wrong = [...wanted.filter(f => !files.includes(f)).map(f => `${f} is missing`), ...files.filter(f => !wanted.includes(f)).map(f => `${f} is not a month from ${launch} to ${last}`)];
  if (wrong.length) throw new Error(`${join(dir, 'puzzles')}: ${wrong.join(', ')}`);

  const puzzles = [];
  for (const [month, count] of days) {
    const { PUZZLES } = await load(join(dir, 'puzzles', `${month}.js`));
    if (PUZZLES.length !== count) throw new Error(`${join(dir, 'puzzles', `${month}.js`)} has ${PUZZLES.length} puzzles, not ${count}`);
    puzzles.push(...PUZZLES);
  }
  if (puzzles.length !== puzzleNumber(last, launch)) throw new Error(`${dir}: ${puzzles.length} puzzles do not reach ${last}`);
  return { launch, puzzles };
}

const site = game => fileURLToPath(new URL(`../../site/${game}`, import.meta.url));

export const sortedPuzzles = async () => (await readPuzzles(site('sorted'), 'SORTED_LAUNCH')).puzzles;
export const crosswords = async () => (await readPuzzles(site('mini-crossword'), 'CROSSWORD_LAUNCH')).puzzles;
export const squiggles = async () => (await readPuzzles(site('squiggle'), 'SQUIGGLE_LAUNCH')).puzzles;

/** Load every month of `schedule`, so all its puzzles can be played. */
export async function loadAll(schedule) {
  for (let n = 1; n <= schedule.count; n++) await schedule.load(schedule.monthOf(n));
}
