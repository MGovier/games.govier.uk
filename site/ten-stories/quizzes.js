// Ten Stories' quizzes: a JSON file for each day, quizzes/2026-12-22.json.
//
// They are JSON, not modules, so that whatever writes them each night can only
// ever add words to the site and never code. docs/quiz-guide.md says how one
// is written, and tools/quizzes/check.mjs checks them.
//
// A night can be missed, so a day may have no quiz. Each quiz names the day of
// the one before it, so that a day nobody could play doesn't end a streak.
//
// A special, such as Christmas Day's, is written by hand, isn't about the news
// and may have pictures. It is in specials/ and takes the place of any news
// quiz for that day.

import { addDays, puzzleNumber } from '../shared/day.js';

// The UK date of quiz #1. Never change it: it would renumber every quiz.
export const TEN_STORIES_LAUNCH = '2026-12-22';

// The days with a special quiz.
export const SPECIALS = ['2026-12-25'];

const LOOK_BACK = 7; // days to look for the latest quiz when today has none

const known = new Map(); // day to its quiz, or null if it has none

/** The quiz number for the UK date `day`. */
export const tenStoriesNumber = day => puzzleNumber(day, TEN_STORIES_LAUNCH);

/** The UK date quiz `n` is for. */
export const dayOf = n => addDays(TEN_STORIES_LAUNCH, n - 1);

/** The quiz for `day`: null if there is none, or undefined if it isn't loaded. */
export const quizFor = day => (day < TEN_STORIES_LAUNCH ? null : known.get(day));

/** Load the quiz for `day`, or null if there is none. Rejects if that can't be told, and may be tried again. */
export async function loadQuiz(day, get = fetch) {
  if (day < TEN_STORIES_LAUNCH) return null;
  if (!known.has(day)) {
    const response = await get(`/ten-stories/${SPECIALS.includes(day) ? 'specials' : 'quizzes'}/${day}.json`);
    if (response.status !== 404 && !response.ok) throw new Error(`${response.status} for the quiz of ${day}`);
    known.set(day, response.status === 404 ? null : await response.json());
  }
  return known.get(day);
}

/** The latest quiz up to `day`, as { day, quiz }, or null if there is none in the last week. */
export async function latestQuiz(day, get = fetch) {
  for (let back = 0; back <= LOOK_BACK; back++) {
    const earlier = addDays(day, -back);
    const quiz = await loadQuiz(earlier, get);
    if (quiz) return { day: earlier, quiz };
  }
  return null;
}
