// The stats page: how many games have been started and finished. The numbers
// come from worker/stats.js.

import { add, axisTop, everyDay, topCountries } from './logic.js';
import { longDate, shortDate, ukDate } from '../shared/day.js';

const SVG = 'http://www.w3.org/2000/svg';
const DEVICES = { mobile: 'Phones and tablets', desktop: 'Computers' };

const $ = id => document.getElementById(id);
const number = n => n.toLocaleString('en-GB');
const percent = x => `${+(x * 100).toFixed(2)}%`;

function el(tag, text, attributes = {}) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  for (const [name, value] of Object.entries(attributes)) e.setAttribute(name, value);
  return e;
}

function rect(attributes) {
  const r = document.createElementNS(SVG, 'rect');
  for (const [name, value] of Object.entries({ width: '100%', height: '100%', ...attributes })) r.setAttribute(name, value);
  return r;
}

// A bar is an oversized rounded box slid partly out of view, which leaves it
// square where it meets the axis.

function bar(share) {
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('class', 'across');
  svg.setAttribute('aria-hidden', 'true');
  if (share) svg.append(rect({ x: percent(share - 2), width: '200%', rx: 4 }));
  return svg;
}

function column(share, text) {
  const svg = document.createElementNS(SVG, 'svg');
  const title = document.createElementNS(SVG, 'title');
  title.textContent = text;
  svg.append(title, rect({ class: 'hit' }));
  if (share) svg.append(rect({ y: percent(1 - share), height: '200%', rx: 3 }));
  return svg;
}

/** Fill the table `id` with `rows`, with a bar for the games started if it has a column for one. */
function fillTable(id, rows) {
  const table = $(id);
  const bars = table.querySelector('thead td') !== null;
  const most = Math.max(1, ...rows.map(r => r.started));
  table.tBodies[0].replaceChildren(...rows.map(r => {
    const row = el('tr');
    row.append(el('th', r.name, { scope: 'row' }));
    if (bars) {
      const cell = el('td', undefined, { class: 'chart' });
      cell.append(bar(r.started / most));
      row.append(cell);
    }
    row.append(el('td', number(r.started)), el('td', number(r.completed)));
    return row;
  }));
}

function drawDays(days) {
  const top = axisTop(Math.max(...days.map(d => d.started)));
  $('scale').replaceChildren(...[top, top / 2, 0].map(n => el('span', number(n))));
  $('columns').replaceChildren(...days.map(d => column(d.started / top,
    `${longDate(d.name)}: ${number(d.started)} started, ${number(d.completed)} finished`)));
  $('ends').replaceChildren(...[...new Set([days[0], days.at(-1)])].map(d => el('span', shortDate(d.name))));
}

function draw({ range, today, days, games, devices, countries }) {
  const all = everyDay(days, today);
  const sum = add(days);
  const now = all.at(-1) ?? add([]);
  $('today-started').textContent = number(now.started);
  $('today-completed').textContent = number(now.completed);
  $('range-started').textContent = number(sum.started);
  $('range-completed').textContent = number(sum.completed);
  for (const e of document.querySelectorAll('.range')) e.textContent = range;

  $('details').hidden = !all.length;
  if (!all.length) return;
  drawDays(all);
  fillTable('games', games);
  fillTable('devices', devices.map(d => ({ ...d, name: DEVICES[d.name] ?? d.name })));
  fillTable('countries', topCountries(countries));
  fillTable('days', [...all].reverse().map(d => ({ ...d, name: longDate(d.name) })));
}

// ---------- the days shown ----------

const buttons = [...document.querySelectorAll('[data-days]')];
let asked = 0; // the latest request, as an earlier one can arrive after it
let shown; // the UK date it was made on

async function show(range) {
  const request = ++asked;
  shown = ukDate(new Date());
  for (const b of buttons) b.setAttribute('aria-pressed', b.dataset.days === range);
  $('message').textContent = 'Loading…';
  try {
    const response = await fetch(`/stats/data?days=${range}`);
    if (!response.ok) throw new Error(response.status);
    const totals = await response.json();
    if (request !== asked) return;
    draw(totals);
    $('message').textContent = totals.days.length ? '' : 'Nothing has been counted in these days yet.';
  } catch {
    if (request !== asked) return;
    shown = null; // so that coming back to the page tries again
    $('message').textContent = 'The numbers couldn’t be loaded. Try again in a minute.';
  }
}

const inAddress = new URLSearchParams(location.search).get('days');
let range = buttons.some(b => b.dataset.days === inAddress) ? inAddress : '30';
for (const b of buttons) {
  b.addEventListener('click', () => {
    range = b.dataset.days;
    history.replaceState(null, '', `?days=${range}`);
    show(range);
  });
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && ukDate(new Date()) !== shown) show(range);
});
show(range);
