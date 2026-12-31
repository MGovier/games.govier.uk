// Fits the themes in themes.txt into grids and writes them to
// site/squiggle/puzzles/, a file for each month:
//
//   node tools/squiggle/generate.mjs <first>      (make squiggle FROM=98)
//
// Puzzles before #<first> are kept as they are. It refuses to touch one that
// has been played, or tomorrow's, unless given --not-live. For each theme it picks words that make up
// exactly the grid's 48 letters, preferring those listed first, then lays them
// out so that each bends, no two lines cross and none can be traced in a
// second place. The same themes always give the same grids.

import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { COLUMNS, ROWS, MIN_LENGTH, lettersOf } from '../../site/squiggle/logic.js';
import { SQUIGGLE_LAUNCH, SQUIGGLE_LAST } from '../../site/squiggle/schedule.js';
import { addDays, monthOf, puzzleNumber, ukDate } from '../../site/shared/day.js';
import { crosswords, sortedPuzzles } from '../puzzles/lists.mjs';
import { CELLS, NEIGHBOURS, bends, diagonals, readThemes, traces } from './themes.mjs';

const MAX_LENGTH = 12;
const [FEWEST, MOST] = [6, 8]; // words in a puzzle
export const REST = 30; // days before a word comes back

// Words that mustn't turn up in a grid by accident.
const RUDE = ['FUCK', 'SHIT', 'CUNT', 'TWAT', 'WANK', 'COCK', 'DICK', 'SLUT', 'RAPE', 'NAZI', 'PAKI', 'SPIC', 'COON', 'PAEDO', 'FAGGOT', 'NIGGER', 'WHORE', 'PISS', 'SLAG', 'TITS'];

/** A seeded random number generator (mulberry32), returning [0, 1). */
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(list, rand) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Every choice of `words` that fills the grid, best first: the ones nearest the front of the list. */
function choices(words) {
  const all = [];
  const go = (from, picked, left) => {
    if (!left && picked.length >= FEWEST) all.push(picked);
    if (left < MIN_LENGTH || picked.length === MOST) return;
    for (let i = from; i < words.length; i++) {
      const length = lettersOf(words[i]).length;
      if (length <= left) go(i + 1, [...picked, i], left - length);
    }
  };
  go(0, [], CELLS);
  const score = picked => picked.reduce((a, b) => a + b, 0) / picked.length;
  return all.sort((a, b) => score(a) - score(b)).map(picked => picked.map(i => words[i]));
}

/** Every total that some of `lengths` can make. */
function sums(lengths) {
  let out = new Set([0]);
  for (const l of lengths) out = new Set([...out, ...[...out].map(s => s + l)]);
  return out;
}

/** Whether the empty squares fall into groups whose sizes are all in `totals`. */
function canFill(used, totals) {
  const seen = [...used];
  for (let start = 0; start < CELLS; start++) {
    if (seen[start]) continue;
    const group = [start];
    seen[start] = true;
    for (const c of group) for (const d of NEIGHBOURS[c]) if (!seen[d]) { seen[d] = true; group.push(d); }
    if (!totals.has(group.length)) return false;
  }
  return true;
}

const BUDGET = 150; // steps to spend on each go at a line
const GOES = 6; // goes at each line before starting the grid again

/** A line of `length` from `start` through unused squares, that bends, crosses nothing and leaves room for the rest; or null. */
function findLine(start, length, used, crossed, totals, rand) {
  const path = [start];
  let steps = 0;
  used = [...used];
  crossed = new Set(crossed);
  used[start] = true;
  const go = () => {
    if (path.length === length) return bends(path) >= 2 && canFill(used, totals);
    for (const c of shuffled(NEIGHBOURS[path.at(-1)], rand)) {
      if (used[c]) continue;
      if (++steps > BUDGET) return false;
      const [d] = diagonals([path.at(-1), c]);
      if (d !== undefined && crossed.has(d)) continue;
      path.push(c);
      used[c] = true;
      if (d !== undefined) crossed.add(d);
      if (go()) return true;
      path.pop();
      used[c] = false;
      crossed.delete(d);
    }
    return false;
  };
  return go() ? path : null;
}

/** One go at covering the grid with a line of each length: a list of lines, or null. */
function layOut(lengths, rand) {
  const used = Array(CELLS).fill(false);
  const crossed = new Set();
  const lines = [];
  for (let k = 0; k < lengths.length; k++) {
    // Start in the tightest corner, so that no square is left stranded.
    let start = -1;
    let least = Infinity;
    for (let c = 0; c < CELLS; c++) {
      if (used[c]) continue;
      const room = NEIGHBOURS[c].filter(d => !used[d]).length + rand();
      if (room < least) [start, least] = [c, room];
    }
    const totals = sums(lengths.slice(k + 1));
    let line = null;
    for (let i = 0; i < GOES && !line; i++) line = findLine(start, lengths[k], used, crossed, totals, rand);
    if (!line) return null;
    for (const c of line) used[c] = true;
    for (const d of diagonals(line)) crossed.add(d);
    lines.push(rand() < 0.5 ? line : line.reverse());
  }
  return lines;
}

const lettersIn = lines => {
  const letters = Array(CELLS);
  for (const { word, cells } of lines) cells.forEach((c, i) => { letters[c] = word[i]; });
  return letters;
};

/** How much is wrong with a grid: ways to trace a word on other squares, and rude words. */
function faults(lines) {
  const letters = lettersIn(lines);
  const strays = lines.map(({ word, cells }) => traces(letters, word).filter(t => !t.every(c => cells.includes(c))).length);
  return [...strays, ...RUDE.map(w => traces(letters, w).length)].reduce((a, b) => a + b, 0);
}

/** `lines` with some turned round, or swapped with others as long, until there are no faults; or null. */
function mend(lines, rand) {
  let now = faults(lines);
  for (let tries = 0; now && tries < 60; tries++) {
    const i = Math.floor(rand() * lines.length);
    const others = lines.map((_, j) => j).filter(j => j !== i && lines[j].word.length === lines[i].word.length);
    const next = [...lines];
    if (others.length && rand() < 0.5) {
      const j = others[Math.floor(rand() * others.length)];
      next[i] = { ...lines[i], cells: lines[j].cells };
      next[j] = { ...lines[j], cells: lines[i].cells };
    } else {
      next[i] = { ...lines[i], cells: lines[i].cells.toReversed() };
    }
    const then = faults(next);
    if (then <= now) [lines, now] = [next, then];
  }
  return now ? null : lines;
}

/** A grid holding `words`, as { grid, words }, or null if none turns up. */
function fill(words, rand) {
  for (let tries = 0; tries < 200; tries++) {
    // Mostly longest first, as short words are easier to fit in at the end.
    const size = new Map(words.map(w => [w, lettersOf(w).length + rand() * 4]));
    const order = [...words].sort((a, b) => size.get(b) - size.get(a));
    const laid = layOut(order.map(w => lettersOf(w).length), rand);
    const lines = laid && mend(order.map((text, i) => ({ text, word: lettersOf(text), cells: laid[i] })), rand);
    if (!lines) continue;
    const text = lettersIn(lines).join('');
    return {
      grid: Array.from({ length: ROWS }, (_, r) => text.slice(r * COLUMNS, (r + 1) * COLUMNS)),
      words: words.map(w => [w, lines.find(l => l.text === w).cells]),
    };
  }
  return null;
}

const quote = s => `'${s.replaceAll("'", "\\'")}'`;

function format(puzzle, n) {
  return [
    `  // #${n}`, '  {',
    `    clue: ${quote(puzzle.clue)},`, `    theme: ${quote(puzzle.theme)},`,
    `    grid: [${puzzle.grid.map(quote).join(', ')}],`,
    '    words: [', ...puzzle.words.map(([w, cells]) => `      [${quote(w)}, [${cells.join(', ')}]],`), '    ],', '  },',
  ].join('\n');
}

const monthName = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' });

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const from = Number(process.argv[2]);
  if (!Number.isInteger(from) || from < 1) {
    console.error('Usage: node tools/squiggle/generate.mjs <first puzzle to make>');
    process.exit(2);
  }
  const themes = readThemes();
  const dir = fileURLToPath(new URL('../../site/squiggle/puzzles', import.meta.url));
  const dayOf = n => addDays(SQUIGGLE_LAUNCH, n - 1);

  // What's there already. LAST may have been moved on before the new months exist.
  const puzzles = [];
  for (let n = 1; n < Math.min(from, themes.length + 1);) {
    const file = join(dir, `${monthOf(dayOf(n))}.js`);
    if (!existsSync(file)) throw new Error(`Puzzle #${n} is missing, so start from there: ${file}`);
    const { PUZZLES } = await import(pathToFileURL(file).href);
    puzzles.push(...PUZZLES);
    n += PUZZLES.length;
  }
  const locked = puzzleNumber(ukDate(new Date()), SQUIGGLE_LAUNCH) + 1;
  if (from <= locked && !process.argv.includes('--not-live')) throw new Error(`Puzzles up to #${locked} have been played, or will be tomorrow. If Squiggle isn't live yet, add --not-live.`);
  puzzles.length = from - 1;

  const [sorted, crossword] = [await sortedPuzzles(), await crosswords()];
  for (let n = from; n <= themes.length; n++) {
    const { clue, theme, words } = themes[n - 1];
    // Leave out words from the last few weeks and the same day's other games.
    const taken = new Set(puzzles.slice(-REST + 1).flatMap(p => p.words.map(([w]) => lettersOf(w))));
    for (const t of (sorted[n - 1]?.groups ?? []).flatMap(g => g.tiles)) taken.add(lettersOf(t));
    for (const [a] of [...(crossword[n - 1]?.across ?? []), ...(crossword[n - 1]?.down ?? [])]) taken.add(a);
    const usable = words.filter(w => {
      const { length } = lettersOf(w);
      return length >= MIN_LENGTH && length <= MAX_LENGTH && !taken.has(lettersOf(w));
    });
    const rand = seeded(n * 2654435761);
    let made = null;
    const options = choices(usable);
    for (let i = 0; i < options.length && i < 40 && !made; i++) made = fill(options[i], rand);
    if (!made) {
      console.error(`#${n} (${theme}): no grid found. Add words of other lengths to ${usable.map(w => `${w} (${lettersOf(w).length})`).join(', ')}.`);
      process.exit(1);
    }
    puzzles.push({ clue, theme, ...made });
    console.log(`#${n} ${dayOf(n)} ${clue} | ${theme} | ${made.words.map(([w]) => w).join(', ')}`);
  }

  const months = Map.groupBy(puzzles.map((p, i) => ({ p, n: i + 1 })), ({ n }) => monthOf(dayOf(n)));
  for (const [month, list] of months) {
    if (list.at(-1).n < from) continue;
    const name = monthName.format(new Date(`${month}-01T00:00:00Z`));
    writeFileSync(join(dir, `${month}.js`), `// Squiggle puzzles for ${name}, one for each day in order. Made by\n// tools/squiggle/generate.mjs. See ../schedule.js.\nexport const PUZZLES = [\n${list.map(({ p, n }) => format(p, n)).join('\n')}\n];\n`);
  }
  const last = dayOf(themes.length);
  if (last !== SQUIGGLE_LAST) console.log(`\nNow set SQUIGGLE_LAST to '${last}' in site/squiggle/schedule.js.`);
}
