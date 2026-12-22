// Mini Crossword page: draws the grid, clues and keyboard, takes taps and keys,
// keeps the time and shows the results. The rules live in logic.js.

import {
  isFull, isDone, wrongCells, entryAt, firstCursor, chooseEntry, tapCell, stepEntry, arrow, isArrow,
  type, rubOut, reveal, helpText, shareText,
} from './logic.js';
import { CROSSWORD_LAUNCH, schedule } from './schedule.js';
import { crosswordNumber, loadDay, saveDay, loadStats, dayState, dayKey } from './state.js';
import { clock } from '../shared/clock.js';
import { createStore } from '../shared/storage.js';
import { chosenDay, monthOf, ukDate, longDate, shortDate, msUntilNextUkMidnight } from '../shared/day.js';
import { watchForChanges } from '../shared/changes.js';
import { watchForNewDay } from '../shared/new-day.js';
import { initCalendar } from '../shared/calendar.js';
import { currentTheme, initThemeToggle } from '../shared/theme.js';
import { play, celebrate, initSky, motionOK } from '../shared/effects.js';

const store = createStore();
const today = ukDate(new Date());
const day = chosenDay(location.search, CROSSWORD_LAUNCH, today); // the puzzle's day, today's unless ?day= says otherwise
const n = crosswordNumber(day);

// Set if the month's puzzles couldn't be loaded; the page then says so.
const failed = await schedule.load(monthOf(day)).then(() => false, () => true);
document.querySelector('.game').classList.remove('loading');
const game = loadDay(store, n);
const done = () => isDone(game.puzzle, game.letters);
let cursor = game && firstCursor(game.puzzle, game.letters);
let wrong = new Set(); // squares crossed out by the last check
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
  if (!runningSince && !done() && !document.hidden) runningSince = Date.now();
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

const DIR_NAMES = { across: 'Across', down: 'Down' };
const entryName = e => `${e.number} ${DIR_NAMES[e.dir]}`;
const spoken = clue => clue.replaceAll('___', 'blank'); // screen readers skip underscores

const squares = []; // a button for each white square, by cell
const clueButtons = new Map(); // by entry
const LAYOUT = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm-'];

function buildBoard() {
  const { size, solution } = game.puzzle;
  $('play').classList.toggle('six', size === 6); // game.css sizes the squares
  for (let c = 0; c < solution.length; c++) {
    if (solution[c] === null) {
      board.append(el('div', 'black'));
      continue;
    }
    const b = el('button', 'cell');
    b.type = 'button';
    b.dataset.cell = c;
    if (game.puzzle.numbers[c]) b.append(el('span', 'number', game.puzzle.numbers[c]));
    b.append(el('span', 'letter'));
    squares[c] = b;
    board.append(b);
  }
}

function buildClues() {
  for (const entry of game.puzzle.entries) {
    const b = el('button', 'clue');
    b.type = 'button';
    const text = el('span', '', entry.clue);
    b.append(el('strong', '', entry.number), text);
    b.setAttribute('aria-label', `${entryName(entry)}: ${spoken(entry.clue)}`);
    b.addEventListener('click', () => {
      moveTo(chooseEntry(entry, game.letters));
      // The list can be below the screen, so go back up to the grid.
      board.scrollIntoView({ block: 'nearest', behavior: motionOK() ? 'smooth' : 'auto' });
    });
    const li = el('li');
    li.append(b);
    $(entry.dir).append(li);
    clueButtons.set(entry, b);
  }
}

function buildKeyboard() {
  for (const line of LAYOUT) {
    const row = el('div', 'kb-row');
    for (const ch of line) {
      const b = el('button', ch === '-' ? 'key wide' : 'key', ch === '-' ? null : ch);
      b.type = 'button';
      b.dataset.key = ch === '-' ? 'Backspace' : ch;
      if (ch === '-') {
        b.setAttribute('aria-label', 'Delete');
        b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5h11v14h-11l-6-7z"/><path d="M11 9.5l5 5M16 9.5l-5 5"/></svg>';
      }
      row.append(b);
    }
    $('keyboard').append(row);
  }
}

function describe(c, entry) {
  const at = entry.cells.indexOf(c);
  const where = at >= 0 ? `${entryName(entry)}, ${spoken(entry.clue)}, letter ${at + 1} of ${entry.cells.length}`
    : `row ${Math.floor(c / game.puzzle.size) + 1}, column ${(c % game.puzzle.size) + 1}`;
  const state = wrong.has(c) ? ', wrong' : game.revealed.includes(c) ? ', revealed' : '';
  return `${game.letters[c] || 'empty'}${state}, ${where}`;
}

function draw() {
  const entry = entryAt(game.puzzle, cursor);
  squares.forEach((b, c) => {
    b.lastChild.textContent = game.letters[c];
    b.classList.toggle('in-word', entry.cells.includes(c));
    b.classList.toggle('at', c === cursor.cell);
    b.classList.toggle('wrong', wrong.has(c));
    b.classList.toggle('revealed', game.revealed.includes(c));
    b.tabIndex = c === cursor.cell ? 0 : -1;
    b.setAttribute('aria-label', describe(c, entry));
  });
  $('clue-number').textContent = entryName(entry);
  $('clue-text').textContent = entry.clue;
  for (const [e, b] of clueButtons) {
    b.classList.toggle('now', e === entry);
    b.classList.toggle('full', e.cells.every(c => game.letters[c]));
    if (e === entry) b.setAttribute('aria-current', 'true');
    else b.removeAttribute('aria-current');
  }
  $('play').classList.toggle('over', done());
  drawTime();
}

function toast(text, ms = 2200) {
  const t = el('div', 'toast', text);
  $('toasts').append(t);
  setTimeout(() => t.remove(), ms);
}

function announce(text) {
  $('announce').textContent = text;
}

// ---------- playing ----------

/** Move the cursor; the focus follows if it is already in the grid. */
function moveTo(next) {
  cursor = next;
  draw();
  if (board.contains(document.activeElement)) squares[cursor.cell].focus({ preventScroll: true });
}

/** Take new letters, save them and see whether that finished the puzzle. */
function fill(letters, next) {
  const changed = letters.flatMap((l, c) => (l !== game.letters[c] ? [c] : []));
  for (const c of changed) wrong.delete(c);
  game.letters = letters;
  if (done()) stopClock();
  save();
  moveTo(next);
  if (changed.length && game.letters[changed[0]]) play(squares[changed[0]].lastChild, currentTheme(), 'type');
  if (done()) return win();
  if (changed.length && isFull(game.puzzle, letters)) toast('Not quite: something’s wrong');
}

function win() {
  announce(`Solved in ${clock(game.ms)}.`);
  const theme = currentTheme();
  const { size } = game.puzzle;
  squares.forEach((b, c) => play(b, theme, 'win', Math.floor(c / size) + (c % size)));
  celebrate(document.querySelector('.fx'), theme, board);
  setTimeout(showResults, motionOK() ? 1700 : 600);
}

function press(key) {
  if (isArrow(key)) moveTo(arrow(game.puzzle, cursor, key));
  else if (key === 'Enter') moveTo(stepEntry(game.puzzle, game.letters, cursor, 1));
  else if (key === ' ') moveTo(tapCell(game.puzzle, cursor, cursor.cell));
  else if (done()) return;
  else if (key === 'Backspace') {
    const { letters, cursor: next } = rubOut(game.puzzle, game, cursor);
    fill(letters, next);
  } else {
    const { letters, cursor: next } = type(game.puzzle, game, cursor, key);
    fill(letters, next);
  }
}

function onKeydown(e) {
  if (e.ctrlKey || e.metaKey || e.altKey || document.querySelector('dialog[open]')) return;
  // Elsewhere on the page, Enter and Space press the button that has the
  // focus, and the arrow keys scroll.
  const inGrid = board.contains(document.activeElement) || document.activeElement === document.body;
  const ours = /^[a-z]$/i.test(e.key) || e.key === 'Backspace' || (inGrid && (isArrow(e.key) || e.key === 'Enter' || e.key === ' '));
  if (!ours) return;
  e.preventDefault();
  if (e.repeat && !isArrow(e.key) && e.key !== 'Backspace') return;
  press(e.key);
}

function check() {
  if (done() || !game.letters.some(Boolean)) return;
  game.checks++;
  wrong = new Set(wrongCells(game.puzzle, game.letters));
  save();
  draw();
  const k = wrong.size;
  toast(k ? `${k} wrong ${k === 1 ? 'letter' : 'letters'}` : 'All right so far');
}

function revealLetter() {
  if (done() || game.revealed.includes(cursor.cell)) return;
  const { letters, revealed, cursor: next } = reveal(game.puzzle, game, cursor);
  wrong.delete(cursor.cell);
  game.revealed = revealed;
  announce(`${letters[cursor.cell]} revealed.`);
  fill(letters, next);
}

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
  dialog: $('calendar'), path: '/mini-crossword/', launch: CROSSWORD_LAUNCH, shownDay: day, stateOf: k => dayState(store, k),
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
  const over = done();
  $('results-title').textContent = over ? `Solved in ${clock(game.ms)}` : 'Statistics';
  $('results-detail').hidden = !over;
  $('results-detail').textContent = game.checks || game.revealed.length
    ? `With ${helpText(game.checks, game.revealed.length)}` : 'With no help at all';

  $('stat-played').textContent = stats.played;
  $('stat-current').textContent = stats.current;
  $('stat-best').textContent = stats.best;
  $('stat-quickest').textContent = stats.quickest === null ? '–' : clock(stats.quickest);
  $('stat-average').textContent = stats.average === null ? '–' : clock(stats.average);

  $('results-foot').hidden = !over;
  $('next').hidden = day !== today;
  $('results-calendar').hidden = day === today;
  $('copied').textContent = '';
  $('copy-fallback').hidden = true;
  clearInterval(countdownTimer);
  if (over && day === today) {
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
  $('play').hidden = true;
  $('no-puzzle').hidden = false;
  if (n < 1) {
    $('no-puzzle-title').textContent = 'Coming soon';
    $('no-puzzle-text').textContent = `Mini Crossword starts on ${longDate(CROSSWORD_LAUNCH)}.`;
  }
  if (failed) {
    $('no-puzzle-title').textContent = 'The puzzle didn’t load';
    $('no-puzzle-text').textContent = 'Check your connection, then try again.';
    $('retry').hidden = false;
    $('retry').addEventListener('click', () => location.reload());
  }
  $('stats-open').hidden = true;
} else {
  buildBoard();
  buildClues();
  buildKeyboard();
  draw();

  board.addEventListener('click', e => {
    const b = e.target.closest('.cell');
    if (!b) return;
    // Safari doesn't focus a button that is clicked, so do it here.
    b.focus({ preventScroll: true });
    moveTo(tapCell(game.puzzle, cursor, Number(b.dataset.cell)));
  });
  $('keyboard').addEventListener('click', e => {
    const b = e.target.closest('.key');
    if (b) press(b.dataset.key);
  });
  document.addEventListener('keydown', onKeydown);
  $('clue').addEventListener('click', () => moveTo(tapCell(game.puzzle, cursor, cursor.cell)));
  $('previous-clue').addEventListener('click', () => moveTo(stepEntry(game.puzzle, game.letters, cursor, -1)));
  $('next-clue').addEventListener('click', () => moveTo(stepEntry(game.puzzle, game.letters, cursor, 1)));
  $('check').addEventListener('click', check);
  $('reveal').addEventListener('click', revealLetter);
  // A button clicked with the mouse would keep the focus, and with it the Enter
  // and arrow keys. `detail` is 0 if it was pressed from the keyboard.
  $('play').addEventListener('click', e => {
    if (e.detail && !board.contains(e.target)) e.target.closest('button')?.blur();
  });

  // The clues can be read from the start, so the clock runs from then, but
  // only while the page is in view and not behind the first visit's help.
  // Coming back to the page with the help open leaves it stopped, too.
  $('help').addEventListener('close', startClock);
  setInterval(drawTime, 250);
  const leave = () => {
    if (!runningSince) return;
    stopClock();
    save();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) leave();
    else if (!$('help').open) startClock();
  });
  window.addEventListener('pagehide', leave);

  if (done()) {
    setTimeout(showResults, 350);
  } else if (!store.get('mini-crossword:seen-help', false)) {
    store.set('mini-crossword:seen-help', true);
    openDialog($('help'));
  } else {
    startClock();
  }
}
