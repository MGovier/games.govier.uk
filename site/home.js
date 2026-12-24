// Homepage: today's date, the site streak and a card for each game.

import { GAMES } from './games.js';
import { createStore } from './shared/storage.js';
import { siteStreak } from './shared/streak.js';
import { monthOf, ukDate, longDate, msUntilNextUkMidnight } from './shared/day.js';
import { initThemeToggle, currentTheme } from './shared/theme.js';
import { popBadge, initSky } from './shared/effects.js';
import { currentSeason } from './shared/season.js';

const SVG = 'http://www.w3.org/2000/svg';

function svg(markup) {
  const t = document.createElementNS(SVG, 'svg');
  t.setAttribute('viewBox', '0 0 40 40');
  t.innerHTML = markup;
  return t;
}

function badge(state) {
  const b = document.createElement('span');
  b.className = 'badge';
  b.setAttribute('aria-hidden', 'true');
  if (state === 'won') {
    const check = svg('<circle cx="20" cy="20" r="17"/><path class="check" d="M11 21 L18 27 L30 13" stroke-dasharray="40"/>');
    check.classList.add('badge-check');
    const star = svg('<path d="M20 3 L24.5 15 L37 15.5 L27 23.5 L30.5 36 L20 28.5 L9.5 36 L13 23.5 L3 15.5 L15.5 15 Z"/>');
    star.classList.add('badge-star');
    b.append(check, star);
  } else {
    const missed = svg('<circle cx="20" cy="20" r="17"/><path d="M11 22 C14 16 18 16 20 20 C22 24 26 24 29 18"/>');
    missed.classList.add('badge-missed');
    b.append(missed);
  }
  return b;
}

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text) e.textContent = text;
  return e;
}

function card(game, status) {
  const a = el('a', 'card featured');
  a.href = game.path;
  const mini = el('div', 'mini');
  const marks = status.marks.at(-1) ?? game.sample;
  for (const m of marks) mini.append(el('i', m));
  a.append(mini, el('h2', '', game.name), el('p', 'blurb', status.blurb ?? game.blurb), el('p', 'status', status.label));
  if (status.state === 'won' || status.state === 'lost') a.append(badge(status.state));
  return a;
}

const PATIENCE = 1500; // ms to wait for today's puzzles before showing the cards without them

/** Load the month's puzzles, or give up waiting: a card can do without. */
function loadToday(today) {
  const loads = GAMES.map(g => (g.load ? g.load(today) : g.schedule?.load(monthOf(today))));
  return Promise.race([Promise.allSettled(loads), new Promise(r => setTimeout(r, PATIENCE))]);
}

let shown; // the UK date on the page
let stale = false; // something was saved in another tab since the cards were drawn
const popped = new Set(); // the badges that have made their entrance

async function render() {
  const store = createStore();
  const today = ukDate(new Date());
  shown = today;
  stale = false;
  document.getElementById('date').textContent = longDate(today);

  const streak = siteStreak(store, today);
  const pill = document.getElementById('streak');
  pill.hidden = streak === 0;
  pill.textContent = `🔥 ${streak}-day streak`;

  await loadToday(today);
  if (shown !== today) return; // a newer day is being drawn

  const list = document.getElementById('games');
  const focused = [...list.children].indexOf(document.activeElement);
  list.replaceChildren();
  for (const game of GAMES) {
    const c = card(game, game.status(store, today));
    list.append(c);
    const b = c.querySelector('.badge');
    const id = `${today} ${game.id}`;
    if (b && !popped.has(id)) popBadge(b, currentTheme());
    if (b) popped.add(id);
  }
  const soon = el('div', 'card soon');
  soon.setAttribute('aria-hidden', 'true');
  const mini = el('div', 'mini');
  for (let i = 0; i < 5; i++) mini.append(el('i'));
  soon.append(mini, el('h2', '', 'More soon'), el('p', 'blurb', 'Another brain game is on its way'));
  list.append(soon);
  if (focused >= 0) list.children[focused].focus({ preventScroll: true });
}

function greet() {
  const line = document.getElementById('greeting');
  const season = currentSeason();
  line.hidden = !season;
  line.textContent = season?.greeting ?? '';
}

initSky();
greet();
document.addEventListener('seasonchange', greet);
initThemeToggle(document.querySelector('.toggle'));
render();
const refresh = () => {
  if (document.visibilityState === 'visible' && (stale || ukDate(new Date()) !== shown)) render();
};
document.addEventListener('visibilitychange', refresh);
window.addEventListener('focus', refresh);
window.addEventListener('pageshow', e => { if (e.persisted) render(); });
window.addEventListener('storage', () => { stale = true; refresh(); });

// Timers can fire early, so each one sets the next whether or not the day moved on.
const atMidnight = () => setTimeout(() => { refresh(); atMidnight(); }, msUntilNextUkMidnight(new Date()) + 1000);
atMidnight();
