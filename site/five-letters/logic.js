// Five Letters rules. Pure functions with no DOM access, so they can be
// tested directly; game.js connects them to the page.

import { ANSWERS } from './words/answers.js';
import { GUESSES } from './words/guesses.js';

export const LENGTH = 5;
export const MAX_GUESSES = 6;

export const WIN_MESSAGES = [
  'Unbelievable!', 'Brilliant!', 'Marvellous!', 'Lovely stuff!', 'Nicely done!', 'Close shave!',
];

/** The marks for `guess` against `answer`: 'correct', 'present' or 'absent'. */
export function scoreGuess(guess, answer) {
  const marks = Array(LENGTH).fill('absent');
  const left = {};
  for (let i = 0; i < LENGTH; i++) {
    if (guess[i] === answer[i]) marks[i] = 'correct';
    else left[answer[i]] = (left[answer[i]] ?? 0) + 1;
  }
  for (let i = 0; i < LENGTH; i++) {
    if (marks[i] !== 'correct' && left[guess[i]] > 0) {
      marks[i] = 'present';
      left[guess[i]]--;
    }
  }
  return marks;
}

const RANK = { absent: 0, present: 1, correct: 2 };

/** The best mark seen so far for each guessed letter. */
export function keyStates(guesses, answer) {
  const keys = new Map();
  for (const guess of guesses) {
    scoreGuess(guess, answer).forEach((mark, i) => {
      const prev = keys.get(guess[i]);
      if (prev === undefined || RANK[mark] > RANK[prev]) keys.set(guess[i], mark);
    });
  }
  return keys;
}

/** The answer for puzzle `n`; the schedule repeats only once it runs out. */
export function answerFor(n) {
  const i = (n - 1) % ANSWERS.length;
  return ANSWERS[i < 0 ? i + ANSWERS.length : i];
}

function statusOf(answer, guesses) {
  if (guesses.includes(answer)) return 'won';
  return guesses.length >= MAX_GUESSES ? 'lost' : 'playing';
}

/** A game for `answer`, optionally restored from saved guesses. */
export function newGame(answer, guesses = []) {
  return { answer, guesses: [...guesses], current: '', status: statusOf(answer, guesses) };
}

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

/** The game key for a keyboard event, or null if the game should ignore it. */
export function keyFromEvent(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return null;
  // Enter on a link or button reached with the keyboard should follow or
  // press it, not submit the row.
  if (e.key === 'Enter' && e.target?.closest?.('a[href], button')?.matches(':focus-visible')) return null;
  if (e.key === 'Enter' || e.key === 'Backspace') return e.key;
  return /^[a-zA-Z]$/.test(e.key) ? e.key.toLowerCase() : null;
}

const EMOJI = { correct: '🟩', present: '🟨', absent: '⬜' };

/** The text that "Copy result" puts on the clipboard. */
export function shareText(n, game) {
  const score = game.status === 'won' ? game.guesses.length : 'X';
  const rows = game.guesses.map(g => scoreGuess(g, game.answer).map(m => EMOJI[m]).join(''));
  return [`Five Letters #${n} ${score}/${MAX_GUESSES}`, ...rows, 'games.govier.uk'].join('\n');
}
