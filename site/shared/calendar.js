// The calendar panel: a month at a time, showing which of a game's puzzles
// have been finished in this browser. Each day up to today opens its puzzle.

import { addDays, longDate, monthOf, puzzleNumber, ukDate } from './day.js';

const STATES = {
  won: { words: 'solved', mark: '✓', className: 'correct' },
  lost: { words: 'missed out', mark: '✗', className: 'absent' },
  playing: { words: 'in progress', mark: '…', className: 'present' },
  unplayed: { words: 'not played', mark: '', className: '' },
};

const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const monthFormat = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', month: 'long', year: 'numeric' });

/** `month` ('YYYY-MM') moved by `by`, which is 1 or -1. */
const moveMonth = (month, by) => monthOf(addDays(`${month}-01`, by > 0 ? 31 : -1));

/**
 * The cells of `month`, Monday first: nulls up to the 1st, then
 * { day, date, state, open, shown } for each day. `stateOf(n)` says how
 * puzzle `n` stands, and is asked only about days from `launch` to `today`.
 */
export function monthCells(month, { launch, today, shown, stateOf }) {
  const first = `${month}-01`;
  const cells = Array((new Date(`${first}T00:00:00Z`).getUTCDay() + 6) % 7).fill(null);
  for (let day = first; monthOf(day) === month; day = addDays(day, 1)) {
    const state = day >= launch && day <= today ? stateOf(puzzleNumber(day, launch)) : 'none';
    cells.push({ day, date: Number(day.slice(8)), state, open: state !== 'none', shown: day === shown });
  }
  return cells;
}

/** 'Monday 14 December: solved', for screen readers. */
export function cellLabel(cell) {
  return `${longDate(cell.day)}: ${STATES[cell.state].words}`;
}

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text != null) e.textContent = text;
  return e;
}

function dayLink(cell, path, today) {
  const { mark, className } = STATES[cell.state];
  const a = el('a', `cal-day ${className}`.trim());
  a.href = cell.day === today ? path : `${path}?day=${cell.day}`;
  a.setAttribute('aria-label', cellLabel(cell));
  if (cell.shown) a.setAttribute('aria-current', 'page');
  a.append(el('span', '', cell.date), el('span', 'cal-mark', mark));
  return a;
}

const SVG = 'http://www.w3.org/2000/svg';

function stepButton(label, d) {
  const b = el('button', 'icon-button');
  b.type = 'button';
  b.setAttribute('aria-label', label);
  const icon = document.createElementNS(SVG, 'svg');
  icon.setAttribute('class', 'calendar-icon');
  icon.setAttribute('viewBox', '0 0 24 24');
  icon.setAttribute('aria-hidden', 'true');
  const path = document.createElementNS(SVG, 'path');
  path.setAttribute('d', d);
  icon.append(path);
  b.append(icon);
  return b;
}

/**
 * Fill `dialog` with the calendar of the game at `path`, whose first puzzle
 * was on `launch`. `shownDay` is the day of the puzzle on the page.
 * `loadMonth(month)`, if given, is called with each month shown, to have its
 * puzzles ready by the time one is picked.
 */
export function initCalendar({ dialog, path, launch, shownDay, stateOf, loadMonth }) {
  let month;
  let today;

  const previous = stepButton('Previous month', 'M15 5l-7 7 7 7');
  const next = stepButton('Next month', 'M9 5l7 7-7 7');
  const title = el('h3', 'cal-title');
  title.setAttribute('aria-live', 'polite');
  const nav = el('div', 'cal-nav');
  nav.append(previous, title, next);

  const table = el('table', 'cal');
  const head = el('tr');
  for (const name of WEEKDAYS) {
    const th = el('th', '', name[0]);
    th.scope = 'col';
    th.abbr = name;
    th.setAttribute('aria-label', name);
    head.append(th);
  }
  const thead = el('thead');
  thead.append(head);
  const body = el('tbody');
  table.append(thead, body);

  const key = el('ul', 'cal-key');
  for (const { mark, words, className } of Object.values(STATES).filter(s => s.mark)) {
    const li = el('li');
    const swatch = el('span', `cal-swatch ${className}`, mark);
    swatch.setAttribute('aria-hidden', 'true');
    li.append(swatch, words);
    key.append(li);
  }
  dialog.append(nav, table, key);

  function draw() {
    title.textContent = monthFormat.format(new Date(`${month}-01T00:00:00Z`));
    previous.disabled = month <= monthOf(launch);
    next.disabled = month >= monthOf(today);
    const cells = monthCells(month, { launch, today, shown: shownDay, stateOf });
    body.replaceChildren();
    for (let i = 0; i < cells.length; i += 7) {
      const row = el('tr');
      for (let j = i; j < i + 7; j++) {
        const td = el('td');
        const cell = cells[j];
        if (cell) td.append(cell.open ? dayLink(cell, path, today) : el('span', 'cal-day shut', cell.date));
        row.append(td);
      }
      body.append(row);
    }
    loadMonth?.(month);
  }

  function step(by) {
    month = moveMonth(month, by);
    draw();
    // A disabled button loses the focus, so hand it to the other one.
    const [used, other] = by > 0 ? [next, previous] : [previous, next];
    if (used.disabled) other.focus();
  }
  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));

  return {
    open() {
      today = ukDate(new Date());
      month = monthOf(shownDay);
      draw();
      if (!dialog.open) dialog.showModal();
    },
  };
}
