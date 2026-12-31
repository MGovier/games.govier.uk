// One Line page: draws the grid and the line, takes drags, taps and keys,
// keeps the time and shows the results. The rules live in logic.js.

import {
  LEVEL_NAMES, start, isDone, lengthOf, alongRow, reached, dragOver, tap, press, hint, isRewind, place, shareText,
} from './logic.js';
import { ONE_LINE_LAUNCH } from './puzzles.js';
import { oneLineNumber, loadDay, saveDay, loadStats, dayState, dayKey } from './state.js';
import { clock, count } from '../shared/clock.js';
import { createStore } from '../shared/storage.js';
import { chosenDay, ukDate, longDate, shortDate, msUntilNextUkMidnight } from '../shared/day.js';
import { watchForChanges } from '../shared/changes.js';
import { watchForNewDay } from '../shared/new-day.js';
import { initCalendar } from '../shared/calendar.js';
import { currentTheme, initThemeToggle } from '../shared/theme.js';
import { celebrate, initSky, motionOK } from '../shared/effects.js';

const store = createStore();
const today = ukDate(new Date());
const day = chosenDay(location.search, ONE_LINE_LAUNCH, today); // the puzzle's day, today's unless ?day= says otherwise
const n = oneLineNumber(day);
const game = loadDay(store, n);
const SIZE = game?.puzzle.size; // squares each way
const CELLS = SIZE ** 2;
const undos = []; // the line before each change, for Undo
let drag = null; // { id, x, y, before } while a finger, pen or mouse is down
let runningSince = 0; // when the clock last started, or 0 while it is stopped
let stale = false; // another tab has moved on, so this page must not save

const $ = id => document.getElementById(id);
const board = $('board');

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

// ---------- time ----------

const elapsed = () => game.ms + (runningSince ? Date.now() - runningSince : 0);

function startClock() {
  if (!runningSince && !isDone(game.puzzle, game.path) && !document.hidden) runningSince = Date.now();
}

function stopClock() {
  game.ms = elapsed();
  runningSince = 0;
}

function save() {
  if (!stale) saveDay(store, n, { ...game, ms: elapsed() }, ukDate(new Date()));
}

function drawTime() {
  $('time').textContent = clock(elapsed());
}

// ---------- drawing ----------

const SVG = 'http://www.w3.org/2000/svg';

function svgEl(tag, className, attributes = {}) {
  const e = document.createElementNS(SVG, tag);
  e.setAttribute('class', className);
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  return e;
}

const middle = c => [(c % SIZE) * 100 + 50, Math.floor(c / SIZE) * 100 + 50];

const squares = [];
const lines = [svgEl('polyline', 'edge'), svgEl('polyline', 'line')];
const dots = [];
const overs = []; // for each bridge, the line's way over it, drawn on top of its deck

/** A bridge's deck and rails. The line along the row goes over it, and the line down the column under. */
function buildBridge(c) {
  const [x, y] = middle(c);
  const clip = svgEl('clipPath', '', { id: `bridge-${c}` });
  clip.append(svgEl('rect', '', { x: x - 50, y: y - 50, width: 100, height: 100 }));
  const over = svgEl('g', 'bridge-over', { 'clip-path': `url(#bridge-${c})` });
  over.append(svgEl('polyline', 'edge'), svgEl('polyline', 'line'));
  overs.push(over);
  const rail = side => `M${x - 46} ${y + side * 40}Q${x - 40} ${y + side * 31} ${x - 28} ${y + side * 31}H${x + 28}Q${x + 40} ${y + side * 31} ${x + 46} ${y + side * 40}`;
  return [clip, svgEl('rect', 'deck', { x: x - 50, y: y - 31, width: 100, height: 62 }), over, svgEl('path', 'rail', { d: rail(-1) + rail(1) })];
}

function buildBoard() {
  board.setAttribute('viewBox', `-2 -2 ${SIZE * 100 + 4} ${SIZE * 100 + 4}`);
  for (let c = 0; c < CELLS; c++) {
    const [x, y] = middle(c);
    squares.push(svgEl('rect', 'cell', { x: x - 47, y: y - 47, width: 94, height: 94, rx: 12 }));
  }
  game.puzzle.dots.forEach((c, i) => {
    const [x, y] = middle(c);
    const g = svgEl('g', 'dot');
    const number = svgEl('text', '', { x, y: y + 1 });
    number.textContent = i + 1;
    g.append(svgEl('circle', '', { cx: x, cy: y, r: 29 }), number);
    dots.push(g);
  });
  board.append(...squares, ...lines, ...game.puzzle.bridges.flatMap(buildBridge), ...dots);
}

function draw() {
  const { path, puzzle } = game;
  const done = isDone(puzzle, path);
  const next = reached(puzzle, path);
  const on = new Set(path);
  // A bridge isn't filled until the line has crossed it both ways.
  for (const c of puzzle.bridges) if (path.indexOf(c) === path.lastIndexOf(c)) on.delete(c);
  squares.forEach((s, c) => s.classList.toggle('on', on.has(c)));
  dots.forEach((d, i) => d.classList.toggle('next', i === next));
  // The end is repeated so that a line of one square still shows as a spot.
  const points = list => list.map(c => middle(c).join()).join(' ');
  for (const l of lines) l.setAttribute('points', points([...path, path.at(-1)]));
  puzzle.bridges.forEach((c, k) => {
    const i = path.findIndex((p, j) => p === c && alongRow(puzzle, path, j));
    for (const l of overs[k].children) l.setAttribute('points', i < 0 ? '' : points(path.slice(i - 1, i + 2)));
  });
  $('left').textContent = `${lengthOf(puzzle) - path.length} left`;
  $('undo').disabled = !undos.length;
  $('clear').disabled = path.length < 2;
  document.querySelector('.game').classList.toggle('over', done);
  drawTime();
}

function describe() {
  const { path, puzzle } = game;
  board.setAttribute('aria-label', isDone(puzzle, path) ? 'The finished puzzle'
    : `Puzzle, ${SIZE} by ${SIZE}. ${puzzle.dots.map((d, i) => `${i + 1} is at ${place(game.puzzle, d)}`).join('. ')}.${puzzle.bridges.map(c => ` There is a bridge at ${place(game.puzzle, c)}.`).join('')}`);
}

function note(text) {
  if ($('note').textContent !== text) $('note').textContent = text;
}

function announce(text) {
  $('announce').textContent = text;
}

// ---------- playing ----------

/** Take the line a move gave, and say why if it was stopped. */
function follow({ path, why }) {
  if (path !== game.path) {
    game.path = path;
    startClock();
  }
  note(why);
}

/** Finish a move that began with the line `before`: count it, save and draw. */
function settle(before) {
  const { path } = game;
  const changed = before.length !== path.length || isRewind(before, path);
  if (changed) {
    undos.push(before);
    if (isRewind(before, path)) game.rewinds++;
    if (isDone(game.puzzle, path)) stopClock();
    save();
    const left = lengthOf(game.puzzle) - path.length;
    const number = game.puzzle.dots.indexOf(path.at(-1)) + 1;
    announce(`${number ? `${number}, ` : ''}${game.puzzle.bridges.includes(path.at(-1)) ? 'Bridge, ' : ''}${place(game.puzzle, path.at(-1))}. ${left} left. ${$('note').textContent}`);
  } else if ($('note').textContent) {
    announce($('note').textContent);
  }
  draw();
  if (changed && isDone(game.puzzle, path)) win();
}

function win() {
  drag = null;
  note('');
  describe();
  announce(`Solved in ${clock(game.ms)}.`);
  celebrate(document.querySelector('.fx'), currentTheme(), board);
  setTimeout(showResults, motionOK() ? 1700 : 600);
}

/** The square at a point on the page, or null outside the board or near a square's edge. */
function cellAt(x, y) {
  const b = board.getBoundingClientRect();
  const c = ((x - b.left) / b.width) * SIZE;
  const r = ((y - b.top) / b.height) * SIZE;
  if (c < 0 || r < 0 || c >= SIZE || r >= SIZE) return null;
  return { cell: Math.floor(r) * SIZE + Math.floor(c), edge: Math.max(Math.abs((c % 1) - 0.5), Math.abs((r % 1) - 0.5)) > 0.4 };
}

board.addEventListener('pointerdown', e => {
  if (isDone(game.puzzle, game.path) || drag || e.button) return;
  const at = cellAt(e.clientX, e.clientY);
  if (!at) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, before: game.path };
  board.setPointerCapture(e.pointerId);
  follow(tap(game.puzzle, game.path, at.cell));
  if (isDone(game.puzzle, game.path)) settle(drag.before);
  else draw();
});

board.addEventListener('pointermove', e => {
  if (e.pointerId !== drag?.id) return;
  // A fast swipe skips squares, so step along the gap since the last event.
  // Edges are ignored, so clipping a corner doesn't pull the line into it.
  const { x, y, before } = drag;
  const [dx, dy] = [e.clientX - x, e.clientY - y];
  const steps = Math.ceil(Math.hypot(dx, dy) / (board.clientWidth / SIZE / 6));
  for (let i = 1; i <= steps && !isDone(game.puzzle, game.path); i++) {
    const at = cellAt(x + (dx * i) / steps, y + (dy * i) / steps);
    if (at && !at.edge && at.cell !== game.path.at(-1)) follow(dragOver(game.puzzle, game.path, at.cell));
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (isDone(game.puzzle, game.path)) settle(before);
  else draw();
});

// Chrome takes a drag for a scroll, even here where nothing scrolls, and then
// ignores the next tap, such as one on Hint.
board.addEventListener('touchmove', e => { if (drag) e.preventDefault(); }, { passive: false });

for (const type of ['pointerup', 'pointercancel']) {
  board.addEventListener(type, e => {
    if (e.pointerId !== drag?.id) return;
    const { before } = drag;
    drag = null;
    settle(before);
  });
}

document.addEventListener('keydown', e => {
  if (!game || isDone(game.puzzle, game.path) || drag || e.altKey || document.querySelector('dialog[open]')) return;
  // Elsewhere on the page the arrow keys scroll.
  const focus = document.activeElement;
  if (focus !== document.body && focus !== board && !$('controls').contains(focus)) return;
  if (e.ctrlKey || e.metaKey) {
    if (e.key === 'z') { e.preventDefault(); undo(); }
    return;
  }
  const result = press(game.puzzle, game.path, e.key);
  if (!result) return;
  e.preventDefault();
  const before = game.path;
  follow(result);
  settle(before);
});

function undo() {
  if (!undos.length || drag || isDone(game.puzzle, game.path)) return;
  game.path = undos.pop();
  game.rewinds++;
  note('');
  save();
  announce(`Undone. ${place(game.puzzle, game.path.at(-1))}.`);
  draw();
  keepFocus($('undo'));
}

/** A button that has just been disabled loses the focus, so hand it to the board. */
function keepFocus(button) {
  if (button.disabled && [button, document.body].includes(document.activeElement)) board.focus({ preventScroll: true });
}

$('undo').addEventListener('click', undo);

$('clear').addEventListener('click', () => {
  if (drag) return;
  const before = game.path;
  follow({ path: start(game.puzzle), why: '' });
  settle(before);
  keepFocus($('clear'));
});

$('hint').addEventListener('click', () => {
  if (drag || isDone(game.puzzle, game.path)) return;
  const before = game.path;
  const { path, wrong } = hint(game.puzzle, before);
  game.hints++;
  follow({ path, why: wrong ? 'It went wrong after here' : 'One square added' });
  // Going back to the right line is the hint's doing, not the player's rewind.
  const { rewinds } = game;
  settle(before);
  if (game.rewinds !== rewinds) { game.rewinds = rewinds; save(); }
});

// ---------- dialogs ----------

function openDialog(d) {
  if (d.open) return;
  d.showModal();
  d.scrollTop = 0; // some browsers keep the place from last time
}

/** The results after a game ends, unless the player has already opened something else. */
function showResults() {
  if (!document.querySelector('dialog[open]')) openResults();
}

for (const d of document.querySelectorAll('dialog')) {
  d.addEventListener('click', e => {
    if (e.target.closest('.panel-close, [data-close]')) return d.close();
    // Clicks on the dialog element itself land either on its padding or on
    // the backdrop; only the backdrop (outside its box) should close it.
    if (e.target !== d) return;
    const b = d.getBoundingClientRect();
    const outside = e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
    if (outside) d.close();
  });
}

$('help-open').addEventListener('click', () => openDialog($('help')));
$('stats-open').addEventListener('click', () => openResults());

const calendar = initCalendar({
  dialog: $('calendar'), path: '/one-line/', launch: ONE_LINE_LAUNCH, shownDay: day, stateOf: k => dayState(store, k),
});
$('calendar-open').addEventListener('click', () => calendar.open());
$('results-calendar').addEventListener('click', () => {
  $('results').close();
  calendar.open();
});

let countdownTimer;

function openResults() {
  const stats = loadStats(store, ukDate(new Date()));
  const done = isDone(game.puzzle, game.path);
  $('results-title').textContent = done ? `Solved in ${clock(game.ms)}` : 'Statistics';
  $('results-detail').hidden = !done;
  $('results-detail').textContent = `${LEVEL_NAMES[game.puzzle.level - 1]} puzzle, ${count(game.rewinds, 'rewind')}, ${count(game.hints, 'hint')}`;

  $('stat-played').textContent = stats.played;
  $('stat-current').textContent = stats.current;
  $('stat-best').textContent = stats.best;
  $('times').replaceChildren(...LEVEL_NAMES.map((name, i) => {
    const div = el('div');
    div.append(el('dt', '', `${name}, ${stats.dist[i]} solved`), el('dd', '', stats.times[i] === null ? '–' : clock(stats.times[i])));
    return div;
  }));

  $('results-foot').hidden = !done;
  $('next').hidden = day !== today;
  $('results-calendar').hidden = day === today;
  $('copied').textContent = '';
  $('copy-fallback').hidden = true;
  clearInterval(countdownTimer);
  if (done && day === today) {
    const tick = () => {
      const s = Math.max(0, Math.floor(msUntilNextUkMidnight(new Date()) / 1000));
      $('countdown').textContent = [s / 3600, (s % 3600) / 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }
  openDialog($('results'));
}

$('results').addEventListener('close', () => clearInterval(countdownTimer));

$('copy').addEventListener('click', async () => {
  const text = shareText(n, game);
  try {
    if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
    await navigator.clipboard.writeText(text);
    $('copied').textContent = 'Copied! Paste it anywhere.';
  } catch {
    const box = $('copy-text');
    box.value = text;
    $('copy-fallback').hidden = false;
    box.focus();
    box.select();
    box.setSelectionRange(0, text.length); // iOS Safari ignores select()
  }
});

// ---------- an out-of-date page ----------

// Set before the new-day watcher, whose move to the new puzzle must win when
// the Back button brings back yesterday's page. Leaving a page saves its time,
// so mark it stale first or it would undo what the other tab did.
watchForChanges(dayKey(n), () => { stale = true; location.reload(); });

// A past puzzle stays open; today's page moves on to the new day's puzzle.
if (day === today) watchForNewDay(day, () => location.replace(location.pathname));

// ---------- start ----------

initSky();
initThemeToggle(document.querySelector('.toggle'));
$('meta').textContent = `${game ? `#${n} · ` : ''}${shortDate(day)}`;
$('past').hidden = day === today;

if (!game) {
  for (const id of ['intro', 'status', 'controls']) $(id).hidden = true;
  board.remove();
  $('no-puzzle').hidden = false;
  if (n < 1) {
    $('no-puzzle-title').textContent = 'Coming soon';
    $('no-puzzle-text').textContent = `One Line starts on ${longDate(ONE_LINE_LAUNCH)}.`;
  }
  $('stats-open').hidden = true;
} else {
  $('level').textContent = LEVEL_NAMES[game.puzzle.level - 1];
  $('level').classList.add(`level-${game.puzzle.level}`);
  const bridged = game.puzzle.bridges.length > 0;
  $('intro-bridges').hidden = $('help-bridges').hidden = !bridged;
  buildBoard();
  describe();
  draw();

  // The clock runs from the first move, and only while the page is in view.
  if (game.path.length > 1 || game.ms) startClock();
  setInterval(drawTime, 250);
  const leave = () => {
    if (!runningSince) return;
    stopClock();
    save();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
    else if (game.path.length > 1 || game.ms) startClock();
  });
  window.addEventListener('pagehide', leave);

  if (isDone(game.puzzle, game.path)) {
    setTimeout(showResults, 350);
  } else if (!store.get('one-line:seen-help', false) || (bridged && !store.get('one-line:seen-bridges', false))) {
    // The help opens again for a player's first bridges.
    store.set('one-line:seen-help', true);
    if (bridged) store.set('one-line:seen-bridges', true);
    openDialog($('help'));
  }
}
