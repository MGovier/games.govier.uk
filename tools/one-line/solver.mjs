// Solves and grades One Line puzzles, for the generator and the tests. Cells
// count from 0, left to right then down; `dots` are the numbered cells in order.
//
// `bridges` are the cells the line crosses twice, once along the row and once
// along the column. The solver treats each as two cells: the bridge's own number
// is the way along the row, and a number after the grid's last is the way along
// the column. Each has just two neighbours, so the line can only go straight
// over. Bridges are never on the edge or side by side.

export function neighbours(size, bridges = []) {
  const near = Array.from({ length: size * size }, (_, i) => {
    const r = Math.floor(i / size);
    const c = i % size;
    return [
      ...(r > 0 ? [i - size] : []), ...(r < size - 1 ? [i + size] : []),
      ...(c > 0 ? [i - 1] : []), ...(c < size - 1 ? [i + 1] : []),
    ];
  });
  for (const b of bridges) {
    const column = near.length;
    const upDown = [b - size, b + size];
    near[b] = [b - 1, b + 1];
    near.push(upDown);
    for (const x of upDown) near[x][near[x].indexOf(b)] = column;
  }
  return near;
}

/** The cell a solver's cell stands for: itself, or the bridge it is half of. */
export const cellOf = (size, bridges, x) => (x < size * size ? x : bridges[x - size * size]);

/** Up to `max` solutions, or null if the search passes `cap` steps. */
export function solutions(size, dots, bridges = [], max = 2, cap = Infinity) {
  const near = neighbours(size, bridges);
  const total = near.length;
  const number = new Map(dots.map((d, i) => [d, i]));
  const end = dots.at(-1);
  const used = new Uint8Array(total);
  const path = [dots[0]];
  const found = [];
  let steps = 0;
  used[dots[0]] = 1;

  // The empty cells must be in one piece, with no dead end except the last dot.
  function possible(head) {
    const start = near[head].find(x => !used[x]);
    if (start === undefined) return false;
    const seen = new Uint8Array(total);
    const queue = [start];
    seen[start] = 1;
    let count = 1;
    while (queue.length) {
      const cell = queue.pop();
      let ways = 0;
      for (const x of near[cell]) {
        if (x === head) ways++;
        if (used[x]) continue;
        ways++;
        if (!seen[x]) { seen[x] = 1; count++; queue.push(x); }
      }
      if (ways < 2 && cell !== end) return false;
    }
    return count === total - path.length;
  }

  // Returns false to stop the whole search.
  function go(head, next) {
    if (++steps > cap) return false;
    if (path.length === total) return found.push(path.map(x => cellOf(size, bridges, x))) < max;
    if (!possible(head)) return true;
    for (const x of near[head]) {
      if (used[x]) continue;
      const k = number.get(x);
      if (k !== undefined && (k !== next || (x === end && path.length < total - 1))) continue;
      used[x] = 1;
      path.push(x);
      const more = go(x, k === undefined ? next : next + 1);
      path.pop();
      used[x] = 0;
      if (!more) return false;
    }
    return true;
  }
  go(dots[0], 1);
  return steps > cap ? null : found;
}

/**
 * How hard a puzzle is to reason out, or null if it needs more than looking
 * one "what if" ahead. Works on the joins between cells, as a person does:
 * certain steps are free (a cell with only two ways left must use both, a loop
 * can't close, numbers can't meet out of order). When those run out, it takes
 * the join that is quickest to prove or rule out by trying it, and adds the
 * number of steps that took.
 */
export function grade(size, dots, bridges = []) {
  const near = neighbours(size, bridges);
  const total = near.length;
  const number = new Map(dots.map((d, i) => [d, i]));
  const need = c => (c === dots[0] || c === dots.at(-1) ? 1 : 2);
  const joins = near.flatMap((list, a) => list.filter(b => b > a).map(b => [a, b]));
  const at = Array.from({ length: total }, () => []);
  joins.forEach(([a, b], j) => { at[a].push(j); at[b].push(j); });
  const other = (j, c) => (joins[j][0] === c ? joins[j][1] : joins[j][0]);

  // The dots met along the line from `c`, which has at most one join so far.
  function follow(state, c) {
    const met = [];
    let cells = 1;
    let from = -1;
    for (;;) {
      if (number.has(c)) met.push(number.get(c));
      const j = at[c].find(x => state[x] === 1 && x !== from);
      if (j === undefined) return { end: c, met, cells };
      from = j;
      c = other(j, c);
      cells++;
    }
  }
  function canJoin(state, j) {
    const [a, b] = joins[j];
    const [p, q] = [follow(state, a), follow(state, b)];
    if (p.end === b) return false; // closes a loop
    const met = [...p.met.reverse(), ...q.met];
    if (met.length < 2) return true;
    const by = met[1] - met[0];
    if (Math.abs(by) !== 1 || met.some((m, i) => i && m - met[i - 1] !== by)) return false;
    return !(met.length === dots.length && p.cells + q.cells < total);
  }
  /** Set join `j` to `value` and all that follows. The steps taken, and whether it failed. */
  function settle(state, first) {
    const queue = [...first];
    let steps = 0;
    while (true) {
      while (queue.length) {
        const [j, value] = queue.pop();
        if (state[j] === value) continue;
        if (state[j]) return { ok: false, steps };
        if (value === 1 && !canJoin(state, j)) return { ok: false, steps };
        state[j] = value;
        steps++;
        for (const c of joins[j]) {
          const on = at[c].filter(x => state[x] === 1);
          const open = at[c].filter(x => !state[x]);
          if (on.length > need(c) || on.length + open.length < need(c)) return { ok: false, steps };
          if (on.length === need(c)) for (const x of open) queue.push([x, -1]);
          else if (on.length + open.length === need(c)) for (const x of open) queue.push([x, 1]);
        }
      }
      const bad = joins.findIndex((_, j) => !state[j] && !canJoin(state, j));
      if (bad < 0) return { ok: true, steps };
      queue.push([bad, -1]);
    }
  }

  const state = new Int8Array(joins.length);
  const corners = at.flatMap((list, c) => (list.length === need(c) ? list.map(j => [j, 1]) : []));
  if (!settle(state, corners).ok) return null;
  let effort = 0;
  while (state.includes(0)) {
    let best = null;
    for (let j = 0; j < joins.length; j++) {
      if (state[j]) continue;
      for (const guess of [1, -1]) {
        const { ok, steps } = settle(state.slice(), [[j, guess]]);
        if (!ok && (!best || steps < best.steps)) best = { j, value: -guess, steps };
      }
    }
    if (!best) return null;
    effort += best.steps + 1;
    settle(state, [[best.j, best.value]]);
  }
  return effort;
}
