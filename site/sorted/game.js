// Sorted page: draws the grid and solved bands, takes taps, plays the
// animations and shows the results. The rules live in logic.js.

import {
  submit, toggle, remaining, shuffled, shareText, LEVEL_NAMES, MAX_MISTAKES, WIN_MESSAGES,
} from './logic.js';
import { SORTED_LAUNCH, schedule } from './schedule.js';
import { sortedNumber, loadDay, saveDay, loadStats, dayState, dayKey, fillInOutcomes } from './state.js';
import { createStore } from '../shared/storage.js';
import { chosenDay, monthOf, ukDate, longDate, shortDate, msUntilNextUkMidnight } from '../shared/day.js';
import { watchForChanges } from '../shared/changes.js';
import { watchForNewDay } from '../shared/new-day.js';
import { initCalendar } from '../shared/calendar.js';
import { currentTheme, initThemeToggle } from '../shared/theme.js';
import { play, celebrate, initSky, motionOK } from '../shared/effects.js';

const store = createStore();
const today = ukDate(new Date());
const day = chosenDay(location.search, SORTED_LAUNCH, today); // the puzzle's day, today's unless ?day= says otherwise
const n = sortedNumber(day);

// Set if the month's puzzles couldn't be loaded; the page then says so.
const failed = await schedule.load(monthOf(day)).then(() => false, () => true);
document.querySelector('.game').classList.remove('loading');
const saved = loadDay(store, n);
let game = saved?.game;
let order = saved?.order;
let selection = [];
let busy = false;

const $ = id => document.getElementById(id);
const grid = $('grid');
const bands = $('bands');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const capitalise = s => s[0].toUpperCase() + s.slice(1);

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

// ---------- drawing ----------

const tileEls = new Map();

function tileEl(tile) {
  let b = tileEls.get(tile);
  if (!b) {
    b = el('button', 'tile', tile);
    b.type = 'button';
    b.dataset.tile = tile;
    tileEls.set(tile, b);
  }
  return b;
}

function bandEl(group) {
  const b = el('div', `band heat-${group.level}`);
  b.setAttribute('role', 'group');
  b.setAttribute('aria-label', `${capitalise(LEVEL_NAMES[group.level - 1])}: ${group.theme}: ${group.tiles.join(', ')}`);
  b.append(
    el('span', 'level', LEVEL_NAMES[group.level - 1]),
    el('span', 'theme', group.theme),
    el('span', 'members', group.tiles.join(' · ')),
  );
  return b;
}

/** Shrink a tile's text until it fits in two lines without overflowing. */
function fit(b) {
  b.style.fontSize = '';
  let size = parseFloat(getComputedStyle(b).fontSize);
  while (size > 8 && (b.scrollWidth > b.clientWidth || b.scrollHeight > b.clientHeight)) {
    size -= 0.5;
    b.style.fontSize = `${size}px`;
  }
}

/** The groups to show as bands: those found, then (after a loss) the rest. */
function shownGroups() {
  if (game.status !== 'lost') return game.solved;
  return [...game.solved, ...[0, 1, 2, 3].filter(i => !game.solved.includes(i))];
}

function drawBands(groups = shownGroups()) {
  bands.replaceChildren(...groups.map(i => bandEl(game.puzzle.groups[i])));
}

function drawGrid() {
  const left = new Set(game.status === 'lost' ? [] : remaining(game));
  const tiles = order.filter(t => left.has(t)).map(tileEl);
  grid.replaceChildren(...tiles);
  for (const b of tiles) {
    const on = selection.includes(b.dataset.tile);
    b.setAttribute('aria-pressed', String(on));
    b.disabled = game.status !== 'playing';
  }
  for (const b of tiles) fit(b);
}

function drawLives() {
  const left = MAX_MISTAKES - game.mistakes;
  [...document.querySelectorAll('.lives-marks i')].forEach((m, i) => m.classList.toggle('used', i >= left));
  $('lives-text').textContent = `${left} ${left === 1 ? 'mistake' : 'mistakes'} left`;
}

function drawControls() {
  $('submit').disabled = busy || selection.length !== 4;
  $('deselect').disabled = busy || selection.length === 0;
  $('shuffle').disabled = busy;
}

function drawAll() {
  drawBands();
  drawGrid();
  drawLives();
  drawControls();
  document.querySelector('.game').classList.toggle('over', game.status !== 'playing');
}

/** Move tiles from where they were to where they are now (FLIP). */
function flip(before) {
  if (!motionOK()) return Promise.resolve();
  const moves = [];
  for (const b of grid.children) {
    const was = before.get(b);
    if (!was) continue;
    const now = b.getBoundingClientRect();
    const dx = was.left - now.left;
    const dy = was.top - now.top;
    if (!dx && !dy) continue;
    moves.push(b.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      { duration: 320, easing: 'cubic-bezier(.3,.9,.4,1)' }).finished.catch(() => {}));
  }
  return Promise.all(moves);
}

function rects() {
  return new Map([...grid.children].map(b => [b, b.getBoundingClientRect()]));
}

/** Lock group `g` into a band: the tiles hop, then the band slides in. */
async function lockIn(g, groupsShown) {
  const theme = currentTheme();
  const tiles = game.puzzle.groups[g].tiles.map(tileEl);
  await Promise.all(tiles.map((t, i) => play(t, theme, 'win', i)));
  const before = rects();
  drawBands(groupsShown);
  const band = bands.lastElementChild;
  const left = new Set(remaining(game));
  for (const t of groupsShown.flatMap(i => game.puzzle.groups[i].tiles)) left.delete(t);
  grid.replaceChildren(...order.filter(t => left.has(t)).map(tileEl));
  if (motionOK()) {
    band.animate([{ transform: 'scale(.85)', opacity: 0 }, { transform: 'scale(1.03)', opacity: 1, offset: 0.7 }, { transform: 'none' }],
      { duration: 380, easing: 'ease-out' });
  }
  await flip(before);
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

function save() {
  saveDay(store, n, game, order, ukDate(new Date()));
}

function choose(tile) {
  if (busy || game.status !== 'playing') return;
  const next = toggle(selection, tile);
  if (next === selection) return;
  selection = next;
  tileEl(tile).setAttribute('aria-pressed', String(selection.includes(tile)));
  drawControls();
}

async function onSubmit() {
  if (busy || selection.length !== 4) return;
  // Submit is disabled while the guess plays out, which drops its focus.
  const hadFocus = document.activeElement === $('submit');
  const { game: next, event } = submit(game, selection);
  if (!event) return;
  const theme = currentTheme();
  if (event === 'repeat') {
    toast('Already tried that');
    return;
  }
  game = next;
  save(); // before the animation, so leaving during it loses nothing
  busy = true;
  drawControls();

  if (event === 'solved' || event === 'won') {
    const g = game.solved.at(-1);
    const group = game.puzzle.groups[g];
    selection = [];
    await lockIn(g, game.solved);
    announce(`Found: ${group.theme}, ${LEVEL_NAMES[group.level - 1]}.`);
  } else {
    await Promise.all(selection.map(t => play(tileEl(t), theme, 'shake')));
    drawLives();
    const lives = MAX_MISTAKES - game.mistakes;
    if (event === 'one-away') toast('One away…');
    else if (event === 'wrong') toast('Not quite');
    announce(`${event === 'one-away' ? 'One away' : 'Not a group'}. ${lives} ${lives === 1 ? 'mistake' : 'mistakes'} left.`);
  }

  if (event === 'won') {
    celebrate(document.querySelector('.fx'), theme, $('board'));
    toast(WIN_MESSAGES[game.mistakes], 2200);
    announce(`Sorted with ${game.mistakes} ${game.mistakes === 1 ? 'mistake' : 'mistakes'}.`);
    drawAll();
    setTimeout(showResults, motionOK() ? 1700 : 600);
  } else if (event === 'lost') {
    selection = [];
    for (const b of grid.children) b.setAttribute('aria-pressed', 'false');
    toast('Out of lives', 1800);
    announce('Out of lives. Here are the groups.');
    await revealRest();
    drawAll();
    setTimeout(showResults, 900);
  }
  busy = false;
  if (game.status === 'playing') drawGrid();
  drawControls();
  if (hadFocus && game.status === 'playing') ($('submit').disabled ? grid.firstElementChild : $('submit'))?.focus();
}

/** After a loss, lock in the groups not found, mildest first. */
async function revealRest() {
  const shown = [...game.solved];
  const missing = [0, 1, 2, 3].filter(i => !shown.includes(i));
  await sleep(motionOK() ? 700 : 100);
  for (const g of missing) {
    for (const t of game.puzzle.groups[g].tiles) tileEl(t).setAttribute('aria-pressed', 'true');
    await sleep(motionOK() ? 350 : 0);
    shown.push(g);
    await lockIn(g, shown);
    await sleep(motionOK() ? 250 : 0);
  }
}

grid.addEventListener('click', e => {
  const b = e.target.closest('.tile');
  if (b) choose(b.dataset.tile);
});

$('submit').addEventListener('click', onSubmit);

$('deselect').addEventListener('click', () => {
  if (busy) return;
  // Deselect is disabled once nothing is selected, which drops its focus.
  const hadFocus = document.activeElement === $('deselect');
  selection = [];
  drawGrid();
  drawControls();
  if (hadFocus) grid.firstElementChild?.focus();
});

$('shuffle').addEventListener('click', () => {
  if (busy || game.status !== 'playing') return;
  const left = remaining(game);
  const done = order.filter(t => !left.includes(t));
  const before = rects();
  order = [...shuffled(left), ...done];
  save();
  drawGrid();
  flip(before);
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

const filledIn = fillInOutcomes(store, today); // done already, except on the first visit since they were added

const calendar = initCalendar({
  dialog: $('calendar'), path: '/sorted/', launch: SORTED_LAUNCH, shownDay: day, stateOf: k => dayState(store, k),
  loadMonth: month => schedule.load(month).catch(() => {}), // only a head start
});
$('calendar-open').addEventListener('click', async () => {
  await filledIn;
  calendar.open();
});
$('results-calendar').addEventListener('click', () => {
  $('results').close();
  calendar.open();
});

let countdownTimer;

async function openResults() {
  await filledIn;
  const stats = loadStats(store, ukDate(new Date()));
  const done = game && game.status !== 'playing';
  $('results-title').textContent = game?.status === 'won' ? WIN_MESSAGES[game.mistakes]
    : game?.status === 'lost' ? 'Not this time' : 'Statistics';

  $('stat-played').textContent = stats.played;
  $('stat-wins').textContent = stats.played ? Math.round((stats.wins / stats.played) * 100) : 0;
  $('stat-current').textContent = stats.current;
  $('stat-best').textContent = stats.best;

  const dist = $('dist');
  dist.replaceChildren();
  const most = Math.max(1, ...stats.dist);
  const todayRow = game?.status === 'won' ? game.mistakes : game?.status === 'lost' ? MAX_MISTAKES : -1;
  stats.dist.forEach((count, i) => {
    const li = el('li');
    const bar = el('span', 'bar', count);
    bar.style.width = `${Math.max(8, (count / most) * 100)}%`;
    if (i === todayRow) bar.classList.add('today');
    const label = el('span', '', i === MAX_MISTAKES ? '✗' : i);
    if (i === MAX_MISTAKES) label.setAttribute('aria-label', 'Lost');
    li.append(label, bar);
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
$('meta').textContent = `${game ? `#${n} · ` : ''}${shortDate(day)}`;
$('past').hidden = day === today;

if (!game) {
  for (const id of ['intro', 'board', 'lives', 'controls']) $(id).hidden = true;
  $('no-puzzle').hidden = false;
  if (n < 1) {
    $('no-puzzle-title').textContent = 'Coming soon';
    $('no-puzzle-text').textContent = `Sorted starts on ${longDate(SORTED_LAUNCH)}.`;
  }
  if (failed) {
    $('no-puzzle-title').textContent = 'The puzzle didn’t load';
    $('no-puzzle-text').textContent = 'Check your connection, then try again.';
    $('retry').hidden = false;
    $('retry').addEventListener('click', () => location.reload());
  }
  $('stats-open').hidden = true;
} else {
  drawAll();
  if (game.status !== 'playing') {
    setTimeout(showResults, 350);
  } else if (!store.get('sorted:seen-help', false)) {
    store.set('sorted:seen-help', true);
    openDialog($('help'));
  }
}

// Fit again once the web font has loaded (the first fit may have measured the
// fallback) and when the theme changes the tile border.
const refit = () => { if (game) for (const b of grid.children) fit(b); };
window.addEventListener('resize', refit);
document.addEventListener('themechange', refit);
document.fonts?.ready.then(refit);
