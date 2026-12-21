// How times and counts are written, for the games that keep them.

/** '1:05' for 65000 ms. */
export function clock(ms) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** 'no hints', '1 hint' or '2 hints'. */
export const count = (k, word) => `${k || 'no'} ${word}${k === 1 ? '' : 's'}`;
