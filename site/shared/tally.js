// Counts games started and finished, in totals for each day. All that is sent
// is the game and the event, never anything that says who is playing.
// worker/count.js adds it to the day's totals.

/** Count `event`, 'started' or 'completed', for the game in the folder `game`. */
export function tally(game, event) {
  try {
    globalThis.navigator?.sendBeacon?.(`/count/${game}/${event}`);
  } catch {
    // Counting must never get in the way of a game.
  }
}
