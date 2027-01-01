import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = p => readFileSync(new URL(`../site/${p}`, import.meta.url), 'utf8');
const theme = read('shared/theme.css');

function vars(selector) {
  const block = new RegExp(`html\\.${selector} \\{([^}]*)\\}`).exec(theme)[1];
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})/gi)].map(m => [m[1], m[2]]));
}

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

for (const name of ['light', 'dark']) {
  test(`${name} theme: text on tiles meets WCAG AA`, () => {
    const v = vars(name);
    for (const m of ['correct', 'present', 'absent']) {
      assert.ok(contrast(v[`on-${m}`], v[m]) >= 4.5, `${m}: ${contrast(v[`on-${m}`], v[m]).toFixed(2)}`);
    }
  });
}

test('light theme: the focus ring stands out from the page and cards (3:1)', () => {
  const v = vars('light');
  for (const bg of ['page', 'card', 'card-alt']) {
    assert.ok(contrast(v.focus, v[bg]) >= 3, `${bg}: ${contrast(v.focus, v[bg]).toFixed(2)}`);
  }
});

test("today's bar uses the text colour meant for green", () => {
  assert.match(theme, /\.bar\.today \{[^}]*color: var\(--on-correct\)/);
  assert.match(theme, /\.light \.bar\.today \{[^}]*color: var\(--on-correct\)/);
});

test('tiles and keys cannot be selected or long-pressed on iOS', () => {
  const css = read('five-letters/game.css');
  for (const sel of ['.tile', '.key']) {
    const block = new RegExp(`\\n\\${sel} \\{([^}]*)\\}`).exec(css)[1];
    assert.match(block, /-webkit-user-select: none/, sel);
    assert.match(block, /-webkit-touch-callout: none/, sel);
  }
});

test('Five Letters tiles stay readable on very short screens', () => {
  const css = read('five-letters/game.css');
  const heightBased = css.match(/--tile: [^;]*100dvh[^;]*;/g);
  assert.equal(heightBased.length, 2);
  for (const rule of heightBased) assert.match(rule, /max\(36px, calc\(\(100dvh/);
});

test('quick taps anywhere in a game do not zoom the page, but pinching still can', () => {
  assert.match(read('shared/base.css'), /\n\.game-page \{ touch-action: manipulation; \}/);
  for (const game of ['five-letters', 'sorted', 'one-line', 'mini-crossword', 'squiggle', 'ten-stories']) {
    const html = read(`${game}/index.html`);
    assert.match(html, /<body class="game-page">/, game);
    assert.doesNotMatch(html, /user-scalable|maximum-scale/, game);
  }
});

test('labelled containers have roles screen readers honour', () => {
  const html = read('five-letters/index.html');
  assert.match(html, /id="keyboard" role="group"/);
  assert.doesNotMatch(html, /role="grid"/);
  for (const m of html.matchAll(/<div class="example"([^>]*)>/g)) assert.match(m[1], /role="img"/);
  const js = read('five-letters/game.js');
  assert.doesNotMatch(js, /setAttribute\('role', '(gridcell|row)'\)/);
});

test('the copy fallback selects all its text, including on iOS', () => {
  const js = read('five-letters/game.js');
  const fallback = js.slice(js.indexOf("$('copy-fallback').hidden = false"));
  assert.match(fallback.slice(0, 300), /setSelectionRange\(0, /);
});

// ---- Sorted ----

for (const name of ['light', 'dark']) {
  test(`${name} theme: text on the heat colours meets WCAG AA`, () => {
    const v = vars(name);
    for (const n of [1, 2, 3, 4]) {
      assert.ok(v[`heat-${n}`] && v[`on-heat-${n}`], `heat-${n} defined`);
      const c = contrast(v[`on-heat-${n}`], v[`heat-${n}`]);
      assert.ok(c >= 4.5, `heat-${n}: ${c.toFixed(2)}`);
    }
  });
}

test('Sorted tiles cannot be selected or long-pressed on iOS', () => {
  const css = read('sorted/game.css');
  const block = /\n\.tile \{([^}]*)\}/.exec(css)[1];
  assert.match(block, /-webkit-user-select: none/);
  assert.match(block, /-webkit-touch-callout: none/);
});

test('Sorted containers have roles screen readers honour', () => {
  const html = read('sorted/index.html');
  assert.match(html, /id="grid" role="group"/);
  assert.doesNotMatch(html, /role="grid"/);
  const examples = [...html.matchAll(/<div class="example"([^>]*)>/g)];
  assert.ok(examples.length >= 1);
  for (const m of examples) assert.match(m[1], /role="img"/);
});

test('Sorted tiles are toggle buttons and the copy fallback selects all', () => {
  const js = read('sorted/game.js');
  assert.match(js, /aria-pressed/);
  const fallback = js.slice(js.indexOf("$('copy-fallback').hidden = false"));
  assert.match(fallback.slice(0, 300), /setSelectionRange\(0, /);
});

test('Sorted borrows no other game\'s name', () => {
  for (const f of ['sorted/game.js', 'sorted/index.html', 'sorted/game.css']) {
    assert.doesNotMatch(read(f), /Connections|Connecting Wall|Only Connect/i, f);
  }
});

test('Sorted refits tile text once the web font loads and after a theme change', () => {
  const js = read('sorted/game.js');
  assert.match(js, /document\.fonts\?\.ready\.then\(refit\)/);
  assert.match(js, /addEventListener\('themechange', refit\)/);
});

test('Sorted keeps keyboard focus after a guess: on Submit if it is enabled, else on the grid', () => {
  const js = read('sorted/game.js');
  const end = js.slice(js.indexOf('  busy = false;'));
  assert.match(end.slice(0, 300), /\(\$\('submit'\)\.disabled \? grid\.firstElementChild : \$\('submit'\)\)\?\.focus\(\)/);
});

test('Sorted clears the last wrong guess before revealing the groups after a loss', () => {
  const js = read('sorted/game.js');
  const lost = js.slice(js.indexOf("} else if (event === 'lost') {"));
  const before = lost.slice(0, lost.indexOf('await revealRest()'));
  assert.match(before, /aria-pressed', 'false'/);
});

test('Sorted shows a puzzle number only when there is a puzzle', () => {
  const js = read('sorted/game.js');
  assert.match(js, /\$\('meta'\)\.textContent = `\$\{game \? `#\$\{n\} · ` : ''\}/);
});

// ---- calendar and past puzzles ----

for (const game of ['five-letters', 'sorted', 'one-line', 'mini-crossword', 'squiggle', 'ten-stories']) {
  test(`${game}: the page has the calendar and the parts for past puzzles`, () => {
    const html = read(`${game}/index.html`);
    assert.match(html, /<link rel="stylesheet" href="\/shared\/calendar\.css">/);
    assert.match(html, /<button class="icon-button" id="calendar-open" type="button" aria-label="Calendar">/);
    assert.match(html, /<dialog class="panel" id="calendar" aria-labelledby="calendar-heading">/);
    assert.match(html, new RegExp(`<a id="today-link" href="/${game}/">`));
    assert.match(html, /id="results-calendar"/);
    assert.match(html, /Missed a day\? Open the calendar to play it\./);
  });

  test(`${game}: only today's page moves on at midnight, dropping any ?day=`, () => {
    const js = read(`${game}/game.js`);
    assert.match(js, /if \(day === today\) watchForNewDay\(day, \(\) => location\.replace\(location\.pathname\)\);/);
    assert.equal(js.match(/watchForNewDay\(/g).length, 1);
  });
}

test('both games reload when their page is out of date', () => {
  for (const game of ['five-letters', 'sorted']) {
    const js = read(`${game}/game.js`);
    const stale = js.indexOf('watchForChanges(dayKey(n), () => location.reload());');
    assert.ok(stale > 0, game);
    assert.ok(stale < js.indexOf('if (day === today) watchForNewDay('), `${game}: moving to a new day must win`);
  }
});

test("the calendar marks the puzzle being shown as this page, not as today's date", () => {
  assert.match(read('shared/calendar.js'), /setAttribute\('aria-current', 'page'\)/);
});

for (const game of ['five-letters', 'sorted', 'one-line', 'mini-crossword', 'squiggle', 'ten-stories']) {
  test(`${game}: the results never open by themselves over another panel`, () => {
    const js = read(`${game}/game.js`);
    assert.match(js, /function showResults\(\) \{\n  if \(!document\.querySelector\('dialog\[open\]'\)\) openResults\(\);/);
    assert.doesNotMatch(js, /setTimeout\((\(\) => )?openResults/);
  });
}

for (const game of ['five-letters', 'sorted', 'one-line', 'mini-crossword', 'squiggle', 'ten-stories']) {
  test(`${game}: the help opens at the top, not at the button below it`, () => {
    const help = /<dialog class="panel" id="help"[\s\S]*?<\/dialog>/.exec(read(`${game}/index.html`))[0];
    assert.match(help, /<h2 id="help-title" tabindex="-1" autofocus>/);
    assert.equal(help.match(/autofocus/g).length, 1);
  });
}

test('the homepage catches up with games played in other tabs', () => {
  assert.match(read('home.js'), /addEventListener\('storage', \(\) => \{ stale = true; refresh\(\); \}\);/);
});

// ---- One Line ----

test('drawing a line never scrolls the page or selects anything', () => {
  const block = /\n\.board \{([^}]*)\}/.exec(read('one-line/game.css'))[1];
  assert.match(block, /touch-action: none/);
  assert.match(block, /-webkit-user-select: none/);
  assert.match(block, /-webkit-touch-callout: none/);
});

test('One Line cancels the touches of a drag, or Chrome ignores the next tap', () => {
  assert.match(read('one-line/game.js'), /addEventListener\('touchmove', e => \{ if \(drag\) e\.preventDefault\(\); \}, \{ passive: false \}\);/);
});

test('One Line reloads when out of date, without saving over the other tab', () => {
  const js = read('one-line/game.js');
  const stale = js.indexOf('watchForChanges(dayKey(n), () => { stale = true; location.reload(); });');
  assert.ok(stale > 0);
  assert.ok(stale < js.indexOf('if (day === today) watchForNewDay('));
  assert.match(js, /if \(!stale\) saveDay\(/);
});

test('One Line borrows no other game\'s name', () => {
  for (const f of ['one-line/game.js', 'one-line/index.html', 'one-line/game.css']) {
    assert.doesNotMatch(read(f), /\bZip\b|Flow Free|Numberlink/i, f);
  }
});

// ---- Mini Crossword ----

test('Mini Crossword reloads when out of date, without saving over the other tab', () => {
  const js = read('mini-crossword/game.js');
  const stale = js.indexOf('watchForChanges(dayKey(n), () => { stale = true; location.reload(); });');
  assert.ok(stale > 0);
  assert.ok(stale < js.indexOf('if (day === today) watchForNewDay('));
  assert.match(js, /if \(!stale\) saveDay\(/);
});

test('Mini Crossword starts the clock whenever its help closes', () => {
  assert.match(read('mini-crossword/game.js'), /\$\('help'\)\.addEventListener\('close', startClock\);/);
});

test('Mini Crossword squares and keys cannot be selected or long-pressed on iOS', () => {
  const css = read('mini-crossword/game.css');
  for (const sel of ['.cell', '.key']) {
    const block = new RegExp(`\\n\\${sel} \\{([^}]*)\\}`).exec(css)[1];
    assert.match(block, /-webkit-user-select: none/, sel);
    assert.match(block, /-webkit-touch-callout: none/, sel);
  }
});

test('Mini Crossword stays the same size as a phone\'s toolbar comes and goes', () => {
  const css = read('mini-crossword/game.css');
  assert.match(/--cell: ([^;]*);/.exec(css)[1], /100svh/);
  // The page's minimum height may follow the toolbar; nothing else may.
  assert.doesNotMatch(css.replaceAll('min-height: 100dvh;', '').replace(/\/\*[^]*?\*\//g, ''), /dvh|-height: \d+px\) \{/);
});

// ---- Ten Stories ----

test('Ten Stories reloads when out of date, without saving over the other tab', () => {
  const js = read('ten-stories/game.js');
  const stale = js.indexOf('watchForChanges(dayKey(n, edition), () => { stale = true; location.reload(); });');
  assert.ok(stale > 0);
  assert.ok(stale < js.indexOf('if (day === today) watchForNewDay('));
  assert.match(js, /if \(!stale\) saveDay\(/);
});

test('Ten Stories only ever shows a quiz as text', () => {
  assert.doesNotMatch(read('ten-stories/game.js'), /innerHTML|insertAdjacentHTML|outerHTML/);
});

// ---- Squiggle ----

test('tracing a word never scrolls the page or selects anything', () => {
  const css = read('squiggle/game.css');
  for (const sel of ['.grid', '.letter']) {
    const block = new RegExp(`\\n\\${sel} \\{([^}]*)\\}`).exec(css)[1];
    assert.match(block, /touch-action: none/, sel);
    assert.match(block, /-webkit-user-select: none/, sel);
    assert.match(block, /-webkit-touch-callout: none/, sel);
  }
});

test('Squiggle cancels the touches of a drag, or Chrome ignores the next tap', () => {
  assert.match(read('squiggle/game.js'), /addEventListener\('touchmove', e => \{ if \(drag\?\.moved\) e\.preventDefault\(\); \}, \{ passive: false \}\);/);
});

test('Squiggle reloads when out of date, without saving over the other tab', () => {
  const js = read('squiggle/game.js');
  const stale = js.indexOf('watchForChanges(dayKey(n), () => { stale = true; location.reload(); });');
  assert.ok(stale > 0);
  assert.ok(stale < js.indexOf('if (day === today) watchForNewDay('));
  assert.match(js, /if \(!stale\) saveDay\(/);
});

test('Squiggle borrows no other game\'s name', () => {
  for (const f of ['squiggle/game.js', 'squiggle/index.html', 'squiggle/game.css']) {
    assert.doesNotMatch(read(f), /\bStrands\b|spangram|Boggle/i, f);
  }
});
