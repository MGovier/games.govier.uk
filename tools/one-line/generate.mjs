// Adds puzzles to One Line's schedule, up to COUNT in all:
//
//   node tools/one-line/generate.mjs COUNT
//
// Puzzles already in the file are kept as they are. Puzzle n always comes out
// the same, because its random numbers start from n.

import { existsSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { grade, neighbours, solutions } from './solver.mjs';

const SIZE = 6;
const CELLS = SIZE * SIZE;
const FILE = new URL('../../site/one-line/puzzles.js', import.meta.url);
const LAUNCH = '2026-12-14';

/**
 * The effort, from grade(), that each level covers: Easy, Medium, Hard. The
 * gaps between them keep the levels clearly apart.
 */
export const BANDS = [[0, 8], [20, 50], [75, 200]];

/** The level whose band holds `effort`: 1 to 3, or 0 if it falls between them. */
export const levelOf = effort => (effort === null ? 0 : BANDS.findIndex(([a, b]) => effort >= a && effort <= b) + 1);

function randomFrom(seed) {
  let s = Math.imul(seed, 0x9E3779B1);
  return () => {
    s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const near = neighbours(SIZE);

/** A random line through every cell: a zigzag, reshaped many times from its ends. */
function randomPath(below) {
  let path = Array.from({ length: CELLS }, (_, i) => {
    const r = Math.floor(i / SIZE);
    return r % 2 ? r * SIZE + SIZE - 1 - (i % SIZE) : i;
  });
  for (let k = 0; k < CELLS * 40; k++) {
    if (below(2)) path.reverse();
    const ways = near[path.at(-1)].filter(x => x !== path.at(-2));
    const i = path.indexOf(ways[below(ways.length)]);
    path = [...path.slice(0, i + 1), ...path.slice(i + 1).reverse()];
  }
  return path;
}

/** Number as few cells of a random line as leave it the only solution. */
function candidate(below) {
  const path = randomPath(below);
  const numbered = new Set([0, CELLS - 1]);
  const dots = () => [...numbered].sort((a, b) => a - b).map(i => path[i]);
  while (numbered.size < 4) numbered.add(below(CELLS));
  for (;;) {
    const other = solutions(SIZE, dots()).find(s => s.some((c, i) => c !== path[i]));
    if (!other) break;
    const differ = path.flatMap((c, i) => (c !== other[i] && !numbered.has(i) ? [i] : []));
    numbered.add(differ[below(differ.length)]);
  }
  for (const i of [...numbered]) {
    if (i === 0 || i === CELLS - 1) continue;
    numbered.delete(i);
    if (solutions(SIZE, dots()).length > 1) numbered.add(i);
  }
  return { dots: dots(), path };
}

export function puzzle(n) {
  const random = randomFrom(n);
  const below = k => Math.floor(random() * k);
  const level = 1 + below(3);
  for (;;) {
    const { dots, path } = candidate(below);
    // Numbers next to each other on the line give a step away for nothing.
    const at = dots.map(d => path.indexOf(d));
    if (at.some((p, i) => i && p - at[i - 1] === 1)) continue;
    if (levelOf(grade(SIZE, dots)) !== level) continue;
    const text = cells => cells.map(c => c.toString(36)).join('');
    return { level, dots: text(dots), path: text(path) };
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const count = Number(process.argv[2]);
  if (!Number.isInteger(count) || count < 1) {
    console.error('Usage: node tools/one-line/generate.mjs COUNT');
    process.exit(2);
  }
  const old = existsSync(FILE) ? await import(FILE.href) : { PUZZLES: [], ONE_LINE_LAUNCH: LAUNCH };
  const list = [...old.PUZZLES];
  while (list.length < count) list.push(puzzle(list.length + 1));
  writeFileSync(FILE, `// One Line's schedule: puzzle n is entry n, counted from ONE_LINE_LAUNCH.
// Written by tools/one-line/generate.mjs. Append only: never change a puzzle
// that has been played.
//
// \`level\` is 1 Easy, 2 Medium or 3 Hard. \`dots\` lists the numbered squares in
// order and \`path\` is the only solution, one character for each square: 0-9
// then a-z, left to right then down.
//
// It imports nothing, so CI can load an old copy of it on its own.

// The UK date of puzzle #1. Never change it: it would renumber every puzzle.
export const ONE_LINE_LAUNCH = '${old.ONE_LINE_LAUNCH}';

export const PUZZLES = [
${list.map(p => `  { level: ${p.level}, dots: '${p.dots}', path: '${p.path}' },`).join('\n')}
];
`);
  const [easy, medium, hard] = [1, 2, 3].map(l => list.filter(p => p.level === l).length);
  console.log(`${list.length} puzzles: ${easy} easy, ${medium} medium, ${hard} hard`);
}
