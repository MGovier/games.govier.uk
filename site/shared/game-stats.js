// Saved games and the statistics worked out from them, for every game.
//
// A finished game's record holds the UK date it was finished on. Games
// finished on their own day count towards streaks; days caught up later, from
// the calendar, count only in the totals. Nothing is kept as a running total,
// so reopening an old game can't count it twice.

import { markCompleted } from './streak.js';
import { tally } from './tally.js';

const isDay = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);

/** The UK date the saved `record` was finished on, or null. */
export function finishDate(record) {
  return isDay(record?.finished) ? record.finished : null;
}

/**
 * Save `record` under `key`. If the game is `over`, add `today` as the date it
 * was finished, and count it towards the homepage streak if that is `ownDay`,
 * the puzzle's own day. Never call it for a puzzle already finished: that
 * would replace the first result.
 *
 * `stateNow()` is the game's `dayState` for the puzzle, compared before and
 * after to count the game as started. `key` begins with the game's folder.
 */
export function saveGame(store, key, record, { over, ownDay, today, stateNow }) {
  const wasUnplayed = stateNow() === 'unplayed';
  store.set(key, over ? { ...record, finished: today } : record);
  if (over && today === ownDay) markCompleted(store, today);

  const [game] = key.split(':');
  if (wasUnplayed && stateNow() !== 'unplayed') tally(game, 'started');
  if (over) tally(game, 'completed');
}

/**
 * What a homepage card shows when today's puzzle couldn't be loaded, going by
 * how its record says it stands. `labels` has the words for 'won' and 'lost'.
 */
export function statusWithoutPuzzle(state, labels) {
  const label = { playing: 'In progress', unplayed: 'Play today →', ...labels }[state];
  return { state, label, marks: [] };
}

/**
 * Statistics from `results`, the finished games in puzzle order, each
 * { n, won, bucket, onDay }. `bucket` is the bar it counts towards in the
 * chart of `buckets` bars, or null for none. Today is puzzle `todayN`: until
 * it is finished, the streak is the one up to yesterday.
 */
export function summarise(results, todayN, buckets) {
  const dist = Array(buckets).fill(0);
  let wins = 0;
  let run = 0;
  let last = 0; // the last puzzle in the run
  let best = 0;
  for (const { n, won, bucket, onDay } of results) {
    if (won) wins++;
    if (bucket !== null) dist[bucket]++;
    // A day caught up later is as good as missed: the gap ends the run.
    if (!onDay) continue;
    run = won ? (last === n - 1 ? run + 1 : 1) : 0;
    last = n;
    best = Math.max(best, run);
  }
  return { played: results.length, wins, dist, current: last >= todayN - 1 ? run : 0, best };
}
