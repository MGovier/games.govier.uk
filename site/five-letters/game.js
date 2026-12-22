// Five Letters page: draws the board and keyboard, takes input, plays the
// animations and shows the results. The rules live in logic.js.

import {
  keyFromEvent, scoreGuess, keyStates, shareText, WIN_MESSAGES, LENGTH, MAX_GUESSES,
} from './logic.js';
import { press } from './press.js';
import { loadDay, saveDay, loadStats, dayState, dayKey } from './state.js';
import { createStore } from '../shared/storage.js';
import {
  LAUNCH_DATE, chosenDay, ukDate, puzzleNumber, shortDate, msUntilNextUkMidnight,
} from '../shared/day.js';
import { watchForChanges } from '../shared/changes.js';
import { watchForNewDay } from '../shared/new-day.js';
import { initCalendar } from '../shared/calendar.js';
import { currentTheme, initThemeToggle } from '../shared/theme.js';
import { play, celebrate, initSky, motionOK } from '../shared/effects.js';

const store = createStore();
const today = ukDate(new Date());
const day = chosenDay(location.search, LAUNCH_DATE, today); // the puzzle's day, today's unless ?day= says otherwise
const n = puzzleNumber(day);
let game = loadDay(store, n);
let revealing = false;

const $ = id => document.getElementById(id);
const board = $('board');
const keyboard = $('keyboard');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const MARK_TEXT = { correct: 'correct', present: 'in the word', absent: 'not in the word' };
const RANK = { absent: 0, present: 1, correct: 2 };

// ---------- drawing ----------

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

const rows = [];
for (let r = 0; r < MAX_GUESSES; r++) {
  const row = el('div', 'row');
  row.setAttribute('role', 'group');
  row.setAttribute('aria-label', `Guess ${r + 1}`);
  const tiles = [];
  for (let i = 0; i < LENGTH; i++) {
    const t = el('div', 'tile');
    t.setAttribute('role', 'img');
    row.append(t);
    tiles.push(t);
  }
  board.append(row);
  rows.push({ row, tiles });
}

function setTile(tile, letter, mark) {
  tile.textContent = letter ?? '';
  tile.className = 'tile';
  if (letter) tile.classList.add('filled');
  if (mark) tile.classList.add(mark);
  tile.setAttribute('aria-label', letter ? `${letter.toUpperCase()}${mark ? `, ${MARK_TEXT[mark]}` : ''}` : 'empty');
}

const keys = new Map();
const LAYOUT = ['qwertyuiop', 'asdfghjkl', '+zxcvbnm-'];
for (const line of LAYOUT) {
  const rowEl = el('div', 'kb-row');
  for (const ch of line) {
    const key = ch === '+' ? 'Enter' : ch === '-' ? 'Backspace' : ch;
    const b = el('button', key.length > 1 ? 'key wide' : 'key');
    b.type = 'button';
    b.dataset.key = key;
    if (key === 'Enter') b.textContent = 'Enter';
    else if (key === 'Backspace') {
      b.setAttribute('aria-label', 'Delete');
      b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 5h11v14h-11l-6-7z"/><path d="M11 9.5l5 5M16 9.5l-5 5"/></svg>';
    } else {
      b.textContent = ch;
      keys.set(ch, b);
    }
    rowEl.append(b);
  }
  keyboard.append(rowEl);
}

function setKey(letter, mark) {
  const b = keys.get(letter);
  if (!b) return;
  const prev = ['correct', 'present', 'absent'].find(c => b.classList.contains(c));
  if (prev && RANK[prev] >= RANK[mark]) return;
  b.classList.remove('correct', 'present', 'absent');
  b.classList.add(mark);
  b.setAttribute('aria-label', `${letter.toUpperCase()}, ${MARK_TEXT[mark]}`);
}

function drawAll() {
  rows.forEach(({ tiles }, r) => {
    const guess = game.guesses[r];
    const marks = guess ? scoreGuess(guess, game.answer) : [];
    const letters = guess ?? (r === game.guesses.length ? game.current : '');
    tiles.forEach((t, i) => setTile(t, letters[i], marks[i]));
  });
  for (const [letter, mark] of keyStates(game.guesses, game.answer)) setKey(letter, mark);
}

// ---------- messages ----------

function toast(text, ms = 1500) {
  const t = el('div', 'toast', text);
  $('toasts').append(t);
  if (motionOK()) t.animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'scale(1.06)', opacity: 1 }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
  setTimeout(() => {
    const done = () => t.remove();
    if (!motionOK()) return done();
    t.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-8px)' }], { duration: 250 }).finished.then(done, done);
  }, ms);
}

function announce(text) {
  $('announce').textContent = text;
}

// ---------- playing ----------

async function reveal(r) {
  revealing = true;
  const word = game.guesses[r];
  const marks = scoreGuess(word, game.answer);
  const { tiles } = rows[r];
  const flips = [];
  for (let i = 0; i < LENGTH; i++) {
    const tile = tiles[i];
    flips.push((async () => {
      await play(tile, currentTheme(), 'flipOut', i);
      setTile(tile, word[i], marks[i]);
      setKey(word[i], marks[i]);
      await play(tile, currentTheme(), 'flipIn', i);
    })());
    await sleep(motionOK() ? 260 : 60);
  }
  await Promise.all(flips);
  announce(`Guess ${r + 1} of ${MAX_GUESSES}, ${word.toUpperCase()}: ${[...word].map((ch, i) => `${ch.toUpperCase()} ${MARK_TEXT[marks[i]]}`).join(', ')}.`);
  revealing = false;
}

async function handle(key) {
  if (revealing || document.querySelector('dialog[open]')) return;
  const before = game;
  const { game: next, event } = press(game, key);
  if (!event) return;
  game = next;
  const r = before.guesses.length;
  const { row, tiles } = rows[r] ?? {};

  if (event === 'typed') {
    const t = tiles[before.current.length];
    setTile(t, key);
    play(t, currentTheme(), 'type');
  } else if (event === 'deleted') {
    setTile(tiles[game.current.length], '');
  } else if (event === 'too-short' || event === 'not-a-word') {
    play(row, currentTheme(), 'shake');
    toast(event === 'too-short' ? 'Not enough letters' : 'Not in our word list');
  } else {
    // Saved before the reveal, so leaving during it loses nothing.
    saveDay(store, n, game, ukDate(new Date()));
    await reveal(r);
    if (event === 'won') {
      const theme = currentTheme();
      rows[r].tiles.forEach((t, i) => play(t, theme, 'win', i));
      celebrate(document.querySelector('.fx'), theme, board);
      toast(WIN_MESSAGES[game.guesses.length - 1], 2200);
      announce(`Solved in ${game.guesses.length}.`);
      setTimeout(showResults, motionOK() ? 1700 : 600);
    } else if (event === 'lost') {
      toast(game.answer.toUpperCase(), 3500);
      announce(`Out of guesses. The word was ${game.answer.toUpperCase()}.`);
      setTimeout(showResults, 1300);
    }
  }
}

document.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  const key = keyFromEvent(e);
  if (!key) return;
  e.preventDefault();
  if (e.repeat && key !== 'Backspace') return;
  handle(key);
});

keyboard.addEventListener('click', e => {
  const b = e.target.closest('.key');
  if (!b) return;
  // So that Enter doesn't press it again after a mouse click. `detail` is 0 if
  // it was pressed from the keyboard, which must keep its place.
  if (e.detail) b.blur();
  handle(b.dataset.key);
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
  dialog: $('calendar'), path: '/five-letters/', launch: LAUNCH_DATE, shownDay: day, stateOf: k => dayState(store, k),
});
$('calendar-open').addEventListener('click', () => calendar.open());
$('results-calendar').addEventListener('click', () => {
  $('results').close();
  calendar.open();
});

let countdownTimer;

function openResults() {
  const stats = loadStats(store, ukDate(new Date()));
  const done = game.status !== 'playing';
  $('results-title').textContent = game.status === 'won' ? WIN_MESSAGES[game.guesses.length - 1]
    : game.status === 'lost' ? 'Not this time' : 'Statistics';
  const answer = $('results-answer');
  answer.hidden = game.status !== 'lost';
  answer.textContent = `The word was ${game.answer.toUpperCase()}.`;

  $('stat-played').textContent = stats.played;
  $('stat-wins').textContent = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  $('stat-current').textContent = stats.current;
  $('stat-best').textContent = stats.best;

  const dist = $('dist');
  dist.replaceChildren();
  const most = Math.max(1, ...stats.dist);
  stats.dist.forEach((count, i) => {
    const li = el('li');
    const bar = el('span', 'bar', count);
    bar.style.width = `${Math.max(8, (count / most) * 100)}%`;
    if (game.status === 'won' && game.guesses.length === i + 1) bar.classList.add('today');
    li.append(el('span', '', i + 1), bar);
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
watchForChanges(dayKey(n), () => location.reload());

// A past puzzle stays open; today's page moves on to the new day's puzzle.
if (day === today) watchForNewDay(day, () => location.replace(location.pathname));

// ---------- start ----------

initSky();
initThemeToggle(document.querySelector('.toggle'));
$('meta').textContent = `#${n} · ${shortDate(day)}`;
$('past').hidden = day === today;
drawAll();

if (game.status !== 'playing') {
  setTimeout(showResults, 350);
} else if (!store.get('five-letters:seen-help', false)) {
  store.set('five-letters:seen-help', true);
  openDialog($('help'));
}
