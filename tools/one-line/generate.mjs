// Adds puzzles to One Line's schedule, up to COUNT in all:
//
//   node tools/one-line/generate.mjs COUNT
//
// Puzzles already in the file are kept as they are. Puzzle n always comes out
// the same, because its random numbers start from n.

import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { textOf } from '../../site/one-line/logic.js';
import { ONE_LINE_LAUNCH, PUZZLES } from '../../site/one-line/puzzles.js';
import { cellOf, grade, neighbours, solutions } from './solver.mjs';

const FILE = new URL('../../site/one-line/puzzles.js', import.meta.url);

// From this puzzle on, 2026-12-31, the levels are harder and every seventh
// puzzle, on a Thursday, has bridges.
const HARDER_FROM = 18;
export const hasBridges = n => n >= HARDER_FROM && (n - HARDER_FROM) % 7 === 0;

/**
 * The effort, from grade(), that each level covers: Easy, Medium, Hard. The
 * gaps between them keep the levels clearly apart. Hard puzzles are also on a
 * bigger grid, and stop at 300 because beyond that they are a slog.
 */
export const BANDS = [[20, 50], [75, 150], [180, 300]];
const SIZES = [6, 6, 7];
const FIRST_BANDS = [[0, 8], [20, 50], [75, 200]]; // before HARDER_FROM

/** Puzzle `n`'s level if it takes `effort`: 1 to 3, or 0 if it falls between the bands. */
export const levelOf = (effort, n) => (effort === null ? 0 : (n < HARDER_FROM ? FIRST_BANDS : BANDS).findIndex(([a, b]) => effort >= a && effort <= b) + 1);

function randomFrom(seed) {
  let s = Math.imul(seed, 0x9E3779B1);
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A random line through every cell of `near`, starting from `path` and reshaped many times from its ends. */
function reshape(near, path, below) {
  for (let k = near.length * 40; k > 0; k--) {
    if (below(2)) path.reverse();
    const ways = near[path.at(-1)].filter(x => x !== path.at(-2));
    const i = path.indexOf(ways[below(ways.length)]);
    path = [...path.slice(0, i + 1), ...path.slice(i + 1).reverse()];
  }
  return path;
}

function randomPath(size, below) {
  const zigzag = Array.from({ length: size * size }, (_, i) => {
    const r = Math.floor(i / size);
    return r % 2 ? r * size + size - 1 - (i % size) : i;
  });
  return reshape(neighbours(size), zigzag, below);
}

/** One or two bridges, not on the edge or side by side, and a random line that crosses them. */
function randomBridges(size, below) {
  const total = size * size;
  for (;;) {
    const inside = () => (1 + below(size - 2)) * size + 1 + below(size - 2);
    const bridges = [...new Set(below(2) ? [inside(), inside()] : [inside()])].sort((a, b) => a - b);
    const near = neighbours(size);
    if (bridges.length === 2 && near[bridges[0]].includes(bridges[1])) continue;
    // Any line will do to start from, between two cells that have one.
    const ends = [below(total), below(total)];
    if (ends[0] === ends[1] || ends.some(c => bridges.includes(c))) continue;
    const first = solutions(size, ends, bridges, 1, 5000)?.[0];
    if (!first) continue;
    // Back to the solver's cells: a bridge crossed down the column has its own.
    const cells = first.map((c, i) => (bridges.includes(c) && Math.abs(c - first[i - 1]) === size ? total + bridges.indexOf(c) : c));
    const line = reshape(neighbours(size, bridges), cells, below);
    const path = line.map(x => cellOf(size, bridges, x));
    if (!bridges.includes(path[0]) && !bridges.includes(path.at(-1))) return { bridges, path };
  }
}

/** Number as few cells of a random line as leave it the only solution. */
function candidate(size, below, bridged) {
  const { bridges, path } = bridged ? randomBridges(size, below) : { bridges: [], path: randomPath(size, below) };
  const numbered = new Set([0, path.length - 1]);
  const dots = () => [...numbered].sort((a, b) => a - b).map(i => path[i]);
  while (numbered.size < 4) {
    const i = below(path.length);
    if (!bridges.includes(path[i])) numbered.add(i);
  }
  for (;;) {
    const other = solutions(size, dots(), bridges).find(s => s.some((c, i) => c !== path[i]));
    if (!other) break;
    const differ = path.flatMap((c, i) => (c !== other[i] && !numbered.has(i) && !bridges.includes(c) ? [i] : []));
    numbered.add(differ[below(differ.length)]);
  }
  for (const i of [...numbered]) {
    if (i === 0 || i === path.length - 1) continue;
    numbered.delete(i);
    if (solutions(size, dots(), bridges).length > 1) numbered.add(i);
  }
  return { dots: dots(), bridges, path };
}

export function puzzle(n) {
  const random = randomFrom(n);
  const below = k => Math.floor(random() * k);
  const bridged = hasBridges(n);
  // Thursdays are never Easy. The first is Medium, as bridges are new that day.
  const level = n === HARDER_FROM ? 2 : bridged ? 2 + below(2) : 1 + below(3);
  const size = n < HARDER_FROM ? 6 : SIZES[level - 1];
  for (;;) {
    const { dots, bridges, path } = candidate(size, below, bridged);
    // Numbers next to each other on the line give a step away for nothing.
    const at = dots.map(d => path.indexOf(d));
    if (at.some((p, i) => i && p - at[i - 1] === 1)) continue;
    if (levelOf(grade(size, dots, bridges), n) !== level) continue;
    return { level, ...(size !== 6 && { size }), dots: textOf(dots), ...(bridged && { bridges: textOf(bridges) }), path: textOf(path) };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const count = Number(process.argv[2]);
  if (!Number.isInteger(count) || count < 1) {
    console.error('Usage: node tools/one-line/generate.mjs COUNT');
    process.exit(2);
  }
  const list = [...PUZZLES];
  while (list.length < count) list.push(puzzle(list.length + 1));
  writeFileSync(FILE, `// One Line's schedule: puzzle n is entry n, counted from ONE_LINE_LAUNCH.
// Written by tools/one-line/generate.mjs. Append only: never change a puzzle
// that has been played.
//
// \`level\` is 1 Easy, 2 Medium or 3 Hard. \`dots\` lists the numbered squares in
// order and \`path\` is the only solution, one character for each square: 0-9,
// a-z then A-Z, left to right then down. The grid is \`size\` squares each way, or
// 6 if there's none. \`bridges\`, on Bridge Thursdays, lists the squares the line
// crosses twice, so they are in \`path\` twice.
//
// It imports nothing, so CI can load an old copy of it on its own.

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const ONE_LINE_LAUNCH = '${ONE_LINE_LAUNCH}';

export const PUZZLES = [
${list.map(p => `  { level: ${p.level},${p.size ? ` size: ${p.size},` : ''} dots: '${p.dots}',${p.bridges ? ` bridges: '${p.bridges}',` : ''} path: '${p.path}' },`).join('\n')}
];
`);
  const [easy, medium, hard] = [1, 2, 3].map(l => list.filter(p => p.level === l).length);
  console.log(`${list.length} puzzles: ${easy} easy, ${medium} medium, ${hard} hard`);
}
