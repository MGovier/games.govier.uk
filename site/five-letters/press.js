// Typing in Five Letters. It is apart from logic.js because it needs the long
// list of guesses, which the homepage would otherwise load for nothing.

import { statusOf, LENGTH } from './logic.js';
import { GUESSES } from './words/guesses.js';

/**
 * Apply one key ('a'–'z', 'Enter' or 'Backspace') to `game`.
 * Returns the new game and what happened; the given game is not changed.
 */
export function press(game, key) {
  const none = { game, event: null };
  if (game.status !== 'playing') return none;
  if (key === 'Backspace') {
    if (!game.current) return none;
    return { game: { ...game, current: game.current.slice(0, -1) }, event: 'deleted' };
  }
  if (key === 'Enter') {
    if (game.current.length < LENGTH) return { game, event: 'too-short' };
    if (!GUESSES.has(game.current)) return { game, event: 'not-a-word' };
    const guesses = [...game.guesses, game.current];
    const status = statusOf(game.answer, guesses);
    const event = status === 'playing' ? 'guessed' : status;
    return { game: { ...game, guesses, current: '', status }, event };
  }
  const letter = key.toLowerCase();
  if (!/^[a-z]$/.test(letter) || game.current.length >= LENGTH) return none;
  return { game: { ...game, current: game.current + letter }, event: 'typed' };
}
