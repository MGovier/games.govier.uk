// Squiggle page: draws the letters and lines, takes drags, taps and keys, and
// shows the results. The rules live in logic.js.

import {
  COLUMNS, ROWS, COLOURS, isDone, hintsIn, wordAt, lengths, lettersOf, spell, place, dragOver, tap, submit, hint, shareText,
} from './logic.js';
import { SQUIGGLE_LAUNCH, schedule } from './schedule.js';
import { squiggleNumber, loadDay, saveDay, loadStats, dayState, dayKey, HINT_BUCKETS } from './state.js';
import { count } from '../shared/clock.js';
import { createStore } from '../shared/storage.js';
import { chosenDay, monthOf, ukDate, longDate, shortDate, msUntilNextUkMidnight } from '../shared/day.js';
import { watchForChanges } from '../shared/changes.js';
import { watchForNewDay } from '../shared/new-day.js';
import { initCalendar } from '../shared/calendar.js';
import { currentTheme, initThemeToggle } from '../shared/theme.js';
import { play, celebrate, initSky, motionOK } from '../shared/effects.js';

const store = createStore();
const today = ukDate(new Date());
const day = chosenDay(location.search, SQUIGGLE_LAUNCH, today); // the puzzle's day, today's unless ?day= says otherwise
const n = squiggleNumber(day);

// Set if the month's puzzles couldn't be loaded; the page then says so.
const failed = await schedule.load(monthOf(day)).then(() => false, () => true);
document.querySelector('.game').classList.remove('loading');
let game = loadDay(store, n);
let path = []; // the squares being traced
let drag = null; // { id, x, y, start, moved } while a finger, pen or mouse is down
let dragged = false; // the last press was a drag, so the click that follows isn't a tap
let stale = false; // another tab has moved on, so this page must not save

const $ = id => document.getElementById(id);
const grid = $('grid');

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

// ---------- drawing ----------

const SVG = 'http://www.w3.org/2000/svg';

function svgEl(tag, className, attributes = {}) {
  const e = document.createElementNS(SVG, tag);
  e.setAttribute('class', className);
  for (const [k, v] of Object.entries(attributes)) e.setAttribute(k, v);
  return e;
}

// Lines are drawn with columns 100 wide and rows to match the shape of the grid.
let rowHeight = 100;
const middle = c => [(c % COLUMNS) * 100 + 50, (Math.floor(c / COLUMNS) + 0.5) * rowHeight];
const ink = word => `ink-${(word % COLOURS) + 1}`;
const letters = []; // a button for each square

function buildBoard() {
  [...game.puzzle.grid.join('')].forEach((letter, c) => {
    const b = el('button', 'letter', letter);
    b.type = 'button';
    b.dataset.cell = c;
    b.tabIndex = c ? -1 : 0; // the arrow keys move between the rest
    letters.push(b);
  });
  grid.append(...letters);
  // The grid has no size until the styles arrive, which can be after this runs.
  new ResizeObserver(() => { fitLines(); draw(); }).observe(grid);
}

function fitLines() {
  if (!grid.clientWidth || !grid.clientHeight) return;
  rowHeight = (100 * COLUMNS * grid.clientHeight) / (ROWS * grid.clientWidth);
  $('lines').setAttribute('viewBox', `0 0 ${COLUMNS * 100} ${ROWS * rowHeight}`);
}

const progress = () => `${game.found.length} of ${game.puzzle.words.length} words found`;

/** A line along `cells` with a spot on each, so its way through them is clear. The outline goes under it all. */
function lineEls(cells, className) {
  const points = cells.map(c => middle(c).join()).join(' ');
  const spots = name => cells.map(middle).map(([cx, cy]) => svgEl('circle', name, { cx, cy, r: 36 }));
  return [
    svgEl('polyline', 'edge', { points }), ...spots('spot-edge'),
    svgEl('polyline', `line ${className}`, { points }), ...spots(`spot ${className}`),
  ];
}

function ringEls(word) {
  const [, cells] = game.puzzle.words[word];
  return (game.hinted[word] === 2 ? cells : cells.slice(0, 1)).map((c, i) => {
    const [cx, cy] = middle(c);
    return svgEl('circle', i ? 'ring' : 'ring first', { cx, cy, r: 38 });
  });
}

function draw() {
  const { puzzle, found, hinted } = game;
  const { words } = puzzle;
  const done = isDone(game);
  const rings = words.map((_, i) => i).filter(i => hinted[i] && !found.includes(i));
  $('lines').replaceChildren(
    ...found.flatMap(i => lineEls(words[i][1], ink(i))),
    ...rings.flatMap(ringEls),
    ...(path.length ? lineEls(path, 'tracing-line') : []),
  );
  letters.forEach((b, c) => {
    const word = wordAt(puzzle, c);
    const isFound = found.includes(word);
    const on = path.includes(c);
    b.className = `letter ${isFound ? ink(word) : on ? 'tracing-line' : ''}`.trim();
    const ringed = rings.includes(word) && (hinted[word] === 2 || words[word][1][0] === c);
    b.setAttribute('aria-label', `${b.textContent}, ${place(c)}${isFound ? `, in ${words[word][0]}` : ringed ? ', hint' : ''}`);
    b.setAttribute('aria-pressed', String(on));
    b.setAttribute('aria-disabled', String(isFound));
  });
  $('words').replaceChildren(...words.map(([text], i) => {
    if (found.includes(i)) return el('li', ink(i), text);
    const li = el('li', '', lengths(text));
    li.setAttribute('aria-label', `Not found yet: ${lengths(text)} letters`);
    return li;
  }));
  $('clue-theme').hidden = !done;
  $('clue-theme').textContent = puzzle.theme;
  document.querySelector('.game').classList.toggle('over', done);
}

let messageTimer;

/** Show a `message` for a moment, or else the letters traced so far, or how many words are found. */
function tell(message = '') {
  clearTimeout(messageTimer);
  if (message) messageTimer = setTimeout(tell, 2500);
  $('tracing').textContent = message || spell(game.puzzle, path) || progress();
  $('tracing').classList.toggle('message', message !== '' || !path.length);
}

function announce(text) {
  $('announce').textContent = text;
}

// ---------- playing ----------

function save() {
  if (!stale) saveDay(store, n, game, ukDate(new Date()));
}

const MISSES = {
  short: 'Words have four letters or more',
  part: 'So close: that’s part of a longer one',
  wrong: 'Not one of ours',
};

/** Submit the line on the board, and show what happened. */
function finish() {
  const cells = path;
  const { game: next, event, word } = submit(game, path);
  path = [];
  game = next;
  if (word < 0) {
    draw();
    tell(MISSES[event]);
    announce(MISSES[event]);
    if (event !== 'short') play($('tracing'), currentTheme(), 'shake');
    return;
  }
  save(); // before the animation, so leaving during it loses nothing
  const [text, order] = game.puzzle.words[word];
  draw();
  tell(text);
  announce(`Found ${text}. ${progress()}.`);
  order.forEach((c, i) => play(letters[c], currentTheme(), 'win', i / 2));
  if (event === 'won') win();
}

function win() {
  announce(`All found. The theme was ${game.puzzle.theme}.`);
  celebrate(document.querySelector('.fx'), currentTheme(), $('board'));
  setTimeout(showResults, motionOK() ? 1900 : 600);
}

function clear() {
  path = [];
  draw();
  tell();
}

/** The square at a point on the page, or null away from the middle of one, so that diagonals don't catch the corners. */
function cellAt(x, y) {
  const b = grid.getBoundingClientRect();
  const c = ((x - b.left) / b.width) * COLUMNS;
  const r = ((y - b.top) / b.height) * ROWS;
  if (c < 0 || r < 0 || c >= COLUMNS || r >= ROWS || Math.hypot((c % 1) - 0.5, (r % 1) - 0.5) > 0.4) return null;
  return Math.floor(r) * COLUMNS + Math.floor(c);
}

grid.addEventListener('pointerdown', e => {
  if (drag || e.button || isDone(game)) return;
  dragged = false;
  const b = e.target.closest('.letter');
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: b ? Number(b.dataset.cell) : -1, moved: false };
});

// On the window, as a mouse is only captured once a drag begins: capturing it
// sooner would take the click away from the letter that was tapped.
window.addEventListener('pointermove', e => {
  if (e.pointerId !== drag?.id) return;
  // A fast swipe skips squares, so step along the gap since the last event.
  const { x, y } = drag;
  const [dx, dy] = [e.clientX - x, e.clientY - y];
  const steps = Math.ceil(Math.hypot(dx, dy) / (grid.clientWidth / COLUMNS / 6));
  const before = path;
  for (let i = 1; i <= steps; i++) {
    const c = cellAt(x + (dx * i) / steps, y + (dy * i) / steps);
    if (c === null || c === path.at(-1)) continue;
    if (!drag.moved) {
      if (c === drag.start) continue;
      drag.moved = true;
      dragged = true;
      grid.setPointerCapture(e.pointerId);
      // Carry on from the last letter if that is where the drag began.
      if (drag.start !== path.at(-1)) path = drag.start < 0 ? [] : dragOver(game, [], drag.start);
    }
    path = dragOver(game, path, c);
  }
  drag.x = e.clientX;
  drag.y = e.clientY;
  if (path !== before) {
    draw();
    tell();
  }
});

// Chrome takes a drag for a scroll, even here where nothing scrolls, and then
// ignores the next tap, such as one on Hint. A tap that wobbles is left alone.
grid.addEventListener('touchmove', e => { if (drag?.moved) e.preventDefault(); }, { passive: false });

window.addEventListener('pointerup', e => {
  if (e.pointerId !== drag?.id) return;
  const { moved } = drag;
  drag = null;
  if (!moved) return; // a tap: the click deals with it
  if (path.length > 1) finish();
  else clear();
});

window.addEventListener('pointercancel', e => {
  if (e.pointerId !== drag?.id) return;
  drag = null;
  clear();
});

// Taps, the Enter and Space keys, and screen readers.
grid.addEventListener('click', e => {
  const b = e.target.closest('.letter');
  if (!b || isDone(game) || (dragged && e.detail)) return;
  const c = Number(b.dataset.cell);
  focusOn(c, false);
  const next = tap(game, path, c);
  path = next.path;
  if (next.submit) return finish();
  draw();
  tell();
});

/** Make `c` the letter that Tab comes back to, and move there if `move`. */
function focusOn(c, move = true) {
  for (const b of letters) b.tabIndex = -1;
  letters[c].tabIndex = 0;
  if (move) letters[c].focus();
}

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

grid.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const at = letters.indexOf(document.activeElement);
  if (e.key in ARROWS && at >= 0) {
    e.preventDefault();
    const [dx, dy] = ARROWS[e.key];
    const [x, y] = [(at % COLUMNS) + dx, Math.floor(at / COLUMNS) + dy];
    if (x >= 0 && x < COLUMNS && y >= 0 && y < ROWS) focusOn(y * COLUMNS + x);
  } else if (e.key === 'Escape' && path.length) {
    e.preventDefault();
    clear();
    announce('Cleared.');
  }
});

$('hint').addEventListener('click', () => {
  if (drag || isDone(game)) return;
  const { game: next, word, fresh } = hint(game);
  game = next;
  path = [];
  if (fresh) save();
  draw();
  const [text, cells] = game.puzzle.words[word];
  const all = game.hinted[word] === 2;
  tell(!fresh ? 'Find the ringed word first' : all ? 'It uses these letters' : 'A word starts here');
  const where = all ? `Its letters are ${cells.map(c => `${spell(game.puzzle, [c])} at ${place(c)}`).join('; ')}.`
    : `A word of ${lettersOf(text).length} letters starts with the ${spell(game.puzzle, cells.slice(0, 1))} at ${place(cells[0])}.`;
  announce(`${fresh ? '' : 'Find this word first. '}${where}`);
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
  dialog: $('calendar'), path: '/squiggle/', launch: SQUIGGLE_LAUNCH, shownDay: day, stateOf: k => dayState(store, k),
  loadMonth: month => schedule.load(month).catch(() => {}), // only a head start
});
$('calendar-open').addEventListener('click', () => calendar.open());
$('results-calendar').addEventListener('click', () => {
  $('results').close();
  calendar.open();
});

let countdownTimer;

function openResults() {
  const stats = loadStats(store, ukDate(new Date()));
  const done = isDone(game);
  const hints = hintsIn(game);
  $('results-title').textContent = !done ? 'Statistics' : hints ? 'All found!' : 'All found, no hints!';
  $('results-detail').hidden = !done;
  $('results-detail').textContent = `The theme was ${game.puzzle.theme}. You found ${count(game.puzzle.words.length, 'word')} with ${count(hints, 'hint')}.`;

  $('stat-played').textContent = stats.played;
  $('stat-current').textContent = stats.current;
  $('stat-best').textContent = stats.best;

  const dist = $('dist');
  dist.replaceChildren();
  const most = Math.max(1, ...stats.dist);
  const todayRow = done ? Math.min(hints, HINT_BUCKETS - 1) : -1;
  stats.dist.forEach((count, i) => {
    const li = el('li');
    const bar = el('span', 'bar', count);
    bar.style.width = `${Math.max(8, (count / most) * 100)}%`;
    if (i === todayRow) bar.classList.add('today');
    li.append(el('span', '', i === HINT_BUCKETS - 1 ? `${i}+` : i), bar);
    dist.append(li);
  });

  $('results-foot').hidden = !done;
  $('next').hidden = day !== today;
  $('results-calendar').hidden = day === today;
  $('copied').textContent = '';
  $('copy-fallback').hidden = true;
  clearInterval(countdownTimer);
  if (done && day === today) {
    const tick = () => {
      const ms = msUntilNextUkMidnight(new Date());
      const s = Math.max(0, Math.floor(ms / 1000));
      $('countdown').textContent = [s / 3600, (s % 3600) / 60, s % 60].map(v => String(Math.floor(v)).padStart(2, '0')).join(':');
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }
  openDialog($('results'));
  if (motionOK()) {
    for (const [i, bar] of [...dist.querySelectorAll('.bar')].entries()) {
      bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 500, delay: 80 * i, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
    }
  }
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
// the Back button brings back yesterday's page.
watchForChanges(dayKey(n), () => { stale = true; location.reload(); });

// A past puzzle stays open; today's page moves on to the new day's puzzle.
if (day === today) watchForNewDay(day, () => location.replace(location.pathname));

// ---------- start ----------

initSky();
initThemeToggle(document.querySelector('.toggle'));
$('meta').textContent = `${game ? `#${n} · ` : ''}${shortDate(day)}`;
$('past').hidden = day === today;

if (!game) {
  for (const id of ['clue', 'tracing', 'board', 'words']) $(id).hidden = true;
  $('no-puzzle').hidden = false;
  if (n < 1) {
    $('no-puzzle-title').textContent = 'Coming soon';
    $('no-puzzle-text').textContent = `Squiggle starts on ${longDate(SQUIGGLE_LAUNCH)}.`;
  }
  if (failed) {
    $('no-puzzle-title').textContent = 'The puzzle didn’t load';
    $('no-puzzle-text').textContent = 'Check your connection, then try again.';
    $('retry').hidden = false;
    $('retry').addEventListener('click', () => location.reload());
  }
  $('stats-open').hidden = true;
} else {
  $('clue-text').textContent = game.puzzle.clue;
  buildBoard();
  draw();
  tell();
  if (isDone(game)) {
    setTimeout(showResults, 350);
  } else if (!store.get('squiggle:seen-help', false)) {
    store.set('squiggle:seen-help', true);
    openDialog($('help'));
  }
}
