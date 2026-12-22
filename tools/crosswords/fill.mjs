// Fills Mini Crossword grids around a theme, to choose from and write clues for:
//
//   node tools/crosswords/fill.mjs <puzzle number> <theme word>... [--seconds=20]
//   make crossword-grids N=98 WORDS="mario luigi peach toad yoshi wario"
//
// Give it as many theme words as you can, of three to six letters: each grid
// uses at least two. It avoids answers used lately, and those that are in that
// day's Sorted or near it in Five Letters, and never comes close to repeating a
// whole crossword. It prints the best grids as entries
// for its month in site/mini-crossword/puzzles/, with the clues left empty.

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { crosswords, sortedPuzzles } from '../puzzles/lists.mjs';
import { readPuzzle } from '../../site/mini-crossword/logic.js';
import { ANSWERS } from '../../site/five-letters/words/answers.js';

const PUZZLES = await crosswords();
const SORTED = await sortedPuzzles();

const REST = 14; // days before an answer may come back
const FADE = 60; // days until an answer is as good as new
const SHARED = 3; // the most answers a grid may share with any one crossword
const THEME = 5; // what each theme word adds to a grid's score
const MAX_NODES = 300; // squares of the search tree to try before starting again
const SCORES = { lively: 4, plain: 0, 'last resort': -4 };

const SIZE = 6;
const BLACK = [8, 10]; // the fewest and most black squares

/**
 * Every six by six grid with black squares only in its corners, the same
 * turned half round, whose rows and columns each hold one word of three
 * letters or more.
 */
function shapes() {
  const rows = [];
  for (let start = 0; start <= 3; start++) {
    for (let length = 3; start + length <= SIZE; length++) {
      rows.push('#'.repeat(start) + '.'.repeat(length) + '#'.repeat(SIZE - start - length));
    }
  }
  const turned = row => [...row].reverse().join('');
  const column = (grid, c) => grid.map(row => row[c]).join('');
  return rows.flatMap(a => rows.flatMap(b => rows.map(c => [a, b, c, turned(c), turned(b), turned(a)]))).filter(grid => {
    const black = grid.join('').split('#').length - 1;
    return black >= BLACK[0] && black <= BLACK[1] && [...grid.keys()].every(c => /^#*\.{3,}#*$/.test(column(grid, c)));
  });
}

const SHAPES = shapes().map(grid => ({ grid, slots: readPuzzle({ grid, across: [], down: [] }).entries.map(e => e.cells) }));

/** The word list, as a Map from each word to its score. */
export function readWords(text, extra = []) {
  const words = new Map();
  const never = new Set();
  let list = null;
  for (const line of text.split('\n')) {
    if (line.startsWith('#') || !line.trim()) continue;
    const heading = /^\[(.+)\]$/.exec(line);
    if (heading) {
      list = heading[1];
      continue;
    }
    for (const w of line.split(/\s+/)) {
      if (list === 'never') never.add(w);
      else words.set(w, SCORES[list]);
    }
  }
  for (const w of extra) if (!words.has(w)) words.set(w, 0);
  for (const w of never) words.delete(w);
  return words;
}

const answersOf = p => [...p.across, ...p.down].map(([a]) => a.toLowerCase());

/** For puzzle `n`: the words it can't use, how much to mark down those used before, and the other crosswords' answers. */
export function history(n) {
  const banned = new Set([
    ...(SORTED[n - 1]?.groups ?? []).flatMap(g => g.tiles).map(t => t.toLowerCase()),
    ...ANSWERS.slice(Math.max(0, n - 2), n + 1),
  ]);
  const tired = new Map();
  const others = [];
  PUZZLES.forEach((p, i) => {
    const gap = Math.abs(n - (i + 1));
    if (!gap) return; // refilling a puzzle that is already there
    others.push(new Set(answersOf(p)));
    for (const a of answersOf(p)) {
      if (gap < REST) banned.add(a);
      else if (gap < FADE) tired.set(a, (tired.get(a) ?? 0) + 4 * (1 - gap / FADE));
      else tired.set(a, (tired.get(a) ?? 0) + 0.5);
    }
  });
  return { banned, tired, others };
}

// Sets of words are bitmaps, one for each letter in each place.
function indexWords(words) {
  const index = {};
  for (const length of [3, 4, 5, 6]) {
    const list = [...words.keys()].filter(w => w.length === length);
    const size = Math.ceil(list.length / 32);
    const all = new Uint32Array(size);
    const at = Array.from({ length: length * 26 }, () => new Uint32Array(size));
    list.forEach((w, i) => {
      all[i >> 5] |= 1 << (i & 31);
      for (let k = 0; k < length; k++) at[k * 26 + w.charCodeAt(k) - 97][i >> 5] |= 1 << (i & 31);
    });
    index[length] = { list, all, at };
  }
  return index;
}

const related = (a, b) => a !== b && b.startsWith(a.length > 4 ? a.slice(0, 4) : a);

/**
 * The best grids for the theme, best first: { grid, answers, themed, score }.
 * `words` is a Map from word to score, and `random` returns 0 to 1.
 */
export function fillGrids({ words, theme, banned = new Set(), tired = new Map(), others = [], ms = 20000, keep = 5, random = Math.random }) {
  const usable = new Map([...words].filter(([w]) => !banned.has(w)).map(([w, s]) => [w, s - (tired.get(w) ?? 0)]));
  const themed = [...new Set(theme)].filter(w => !banned.has(w));
  for (const w of themed) usable.set(w, Math.max(usable.get(w) ?? 0, 0) + THEME);
  const index = indexWords(usable);
  const pick = list => list[Math.floor(random() * list.length)];
  const best = [];

  function attempt() {
    const { grid, slots } = pick(SHAPES);
    const cells = new Uint8Array(SIZE * SIZE); // letters 1 to 26, 0 for empty
    const placed = Array(slots.length).fill(null);
    const put = (i, w) => {
      slots[i].forEach((c, k) => { cells[c] = w.charCodeAt(k) - 96; });
      placed[i] = w;
    };
    for (let tries = 0, count = 0; count < 2; tries++) {
      if (tries === 20) return;
      const w = pick(themed);
      const i = Math.floor(random() * slots.length);
      if (placed.includes(w) || placed[i] || slots[i].length !== w.length) continue;
      if (slots[i].some((c, k) => cells[c] && cells[c] !== w.charCodeAt(k) - 96)) continue;
      put(i, w);
      count++;
    }

    let nodes = 0;
    function solve() {
      if (++nodes > MAX_NODES) return false;
      // Fill the slot with the fewest choices next.
      let slot = -1;
      let fewest = Infinity;
      let choices;
      for (let i = 0; i < slots.length; i++) {
        if (placed[i]) continue;
        const { list, all, at } = index[slots[i].length];
        const maps = slots[i].flatMap((c, k) => (cells[c] ? [at[k * 26 + cells[c] - 1]] : []));
        const found = [];
        for (let b = 0; b < all.length; b++) {
          let bits = all[b];
          for (const m of maps) bits &= m[b];
          for (; bits; bits &= bits - 1) found.push(list[b * 32 + 31 - Math.clz32(bits & -bits)]);
        }
        if (!found.length) return false;
        if (found.length < fewest) [slot, fewest, choices] = [i, found.length, found];
      }
      if (slot < 0) return true;
      const ranked = choices.filter(w => !placed.includes(w)).map(w => [usable.get(w) + random() * 7, w])
        .sort((a, b) => b[0] - a[0]).slice(0, 10);
      const before = cells.slice();
      for (const [, w] of ranked) {
        put(slot, w);
        if (solve()) return true;
        placed[slot] = null;
        cells.set(before);
      }
      return false;
    }
    if (!solve() || new Set(placed).size < placed.length) return;
    if (others.some(o => placed.filter(w => o.has(w)).length > SHARED)) return;

    let score = 0;
    for (const w of placed) {
      score += usable.get(w);
      // Two forms of one word, such as NERD and NERDY, spoil a grid.
      if (placed.some(x => related(w, x))) score -= 8;
    }
    const letters = grid.map((row, r) => [...row].map((ch, c) => (ch === '#' ? '#' : String.fromCharCode(cells[r * SIZE + c] + 64))).join(''));
    const result = { grid: letters, answers: placed.map(w => w.toUpperCase()), themed: placed.filter(w => themed.includes(w)), score };
    // Keep one of each lot of grids that are nearly the same.
    const twin = best.findIndex(b => b.answers.filter(a => result.answers.includes(a)).length > 6);
    if (twin < 0) best.push(result);
    else if (best[twin].score < score) best[twin] = result;
    best.sort((a, b) => b.score - a.score);
    best.length = Math.min(best.length, keep);
  }

  if (themed.length < 2) return best;
  const end = Date.now() + ms;
  while (Date.now() < end) attempt();
  return best;
}

/** A grid as an entry for its month's file, with its clues to write. */
export function formatEntry({ grid, answers }, n) {
  const across = readPuzzle({ grid, across: [], down: [] }).entries.filter(e => e.dir === 'across').length;
  const lines = list => list.map(a => `      ['${a}', ''],`);
  return [
    `  // #${n}`, '  {', `    grid: [${grid.map(r => `'${r}'`).join(', ')}],`,
    '    across: [', ...lines(answers.slice(0, across)), '    ],',
    '    down: [', ...lines(answers.slice(across)), '    ],', '  },',
  ].join('\n');
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const seconds = Number(args.find(a => a.startsWith('--seconds='))?.slice(10) ?? 20);
  const [number, ...theme] = args.filter(a => !a.startsWith('--')).map(a => a.toLowerCase());
  const n = Number(number);
  if (!Number.isInteger(n) || n < 1 || theme.length < 2 || !(seconds > 0)) {
    console.error('Usage: node tools/crosswords/fill.mjs <puzzle number> <theme word> <theme word>... [--seconds=20]');
    process.exit(2);
  }
  const { banned, tired, others } = history(n);
  const fits = theme.filter(w => /^[a-z]{3,6}$/.test(w));
  for (const w of theme) {
    if (!fits.includes(w)) console.error(`Leaving out ${w}: it isn't three to six letters.`);
    else if (banned.has(w)) console.error(`Leaving out ${w}: it's in a crossword within ${REST} days, or in another game that day.`);
  }
  const words = readWords(readFileSync(new URL('words.txt', import.meta.url), 'utf8'), ANSWERS);
  const grids = fillGrids({ words, theme: fits, banned, tired, others, ms: seconds * 1000 });
  if (!grids.length) {
    console.error('No grid found. Give it more theme words, shorter ones or more --seconds.');
    process.exit(1);
  }
  for (const g of grids) {
    console.log(`Theme: ${g.themed.join(', ')} (score ${g.score.toFixed(0)})\n${g.grid.map(r => `    ${[...r.replaceAll('#', '·')].join(' ')}`).join('\n')}\n${formatEntry(g, n)}\n`);
  }
}
