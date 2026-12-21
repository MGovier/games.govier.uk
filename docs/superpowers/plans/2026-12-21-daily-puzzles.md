# Daily Puzzles (games.govier.uk) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Daily Puzzles static site: a homepage of daily games showing today's completion, and the first game, Five Letters. It has Sketchbook (light) and Starlight (dark) themes, rich animations, and progress saved only in the browser.

**Architecture:** Hand-written static files in `site/`, with no build step. Pages load ES modules and CSS from the same origin. Pure logic modules (dates, scoring, game reducer, storage, stats) have no DOM access, so Node's built-in test runner tests them directly. UI modules wire those modules to the DOM and the Web Animations API. A Go `sitecheck` enforces the CSP and same-origin rules on `site/`. GitHub Actions tests and checks every PR, and on `main` uploads `site/` to Cloudflare Workers static assets with a pinned Wrangler, mirroring `../govier.uk`.

**Tech Stack:** HTML, CSS, JavaScript ES modules (no frameworks, no npm in the site); Node 26.15.0 (pinned, checksum-verified, into `.bin/`) for `node --test` and the word-list generator; Go 1.26 for `tools/sitecheck` (with `golang.org/x/net/html`); Wrangler 4.173.1 in `deploy/`; GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-21-games-site-design.md`. Visual reference: `docs/superpowers/mockups/light-dark.html`. Open it in a browser; its keyframes, colours and timings are the target feel.

## Global Constraints

- Site name **Daily Puzzles**. Game name **Five Letters**, slug and id `five-letters`, path `/five-letters/`.
- No inline `<script>` or `<style>`, no `style=` attributes, no `on*=` attributes, no `javascript:` URLs. JS may set `element.style` and use `element.animate()`.
- Scripts, styles, fonts and images are served from this site only. No analytics or third-party requests of any kind. Ordinary `<a href>` links to other sites are allowed.
- `site/_headers` for `/*` sets exactly: `Content-Security-Policy: default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; font-src 'self'; connect-src 'self'; media-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`, plus the `Strict-Transport-Security`, `X-Content-Type-Options`, `Referrer-Policy` and `Permissions-Policy` lines copied from `../govier.uk/static/_headers`.
- No npm in the site or its tests. npm is used only in `deploy/` for Wrangler.
- Pin GitHub Actions by full commit hash. Downloads (Node, SCOWL) are verified against a SHA-256 hash committed in the script.
- "Today" is the UK calendar date (`Europe/London`). Puzzle #1 is `LAUNCH_DATE`.
- All storage keys start with `gg:v1:`. If storage is missing or corrupt, the site keeps working with an empty state.
- Copy-result format, exactly:
  `Five Letters #<n> <guesses|X>/6`, one emoji row per guess (`🟩` correct, `🟨` present, `⬜` absent), then `games.govier.uk`, joined by `\n`.
- Do not copy Wordle's name, layout chrome, colours or copy text, including its win messages.
- `prefers-reduced-motion: reduce` turns off confetti, sparkles, spinning, bobbing and the shooting star. Flips become 150 ms fades, and colours still change.
- Fonts: Bricolage Grotesque (headings, tiles, keys) and Atkinson Hyperlegible Next (body). Copy them with their licence files from `../govier.uk/assets/fonts/`.
- The repo is public. Commit nothing private.

## Review Focus

1. **Physical keyboard with modifiers.** Cmd+R, Ctrl+C, Alt+letter and keys pressed while a dialog is open must not type into the board. Caps-lock letters are accepted as lowercase. (Task 3 `keyFromEvent` tests.)
2. **Coming back on a new day.** Yesterday's half-finished board must not show up today. A tab left open past UK midnight reloads to the new puzzle. Skipped days reset streaks. (Task 1 `msUntilNextUkMidnight`; Task 4 `loadDay` and streak tests.)
3. **Broken storage.** Corrupt JSON, a missing `localStorage`, a `setItem` that throws (Safari private mode, quota) or an older-shaped record must give a fresh state, never a crash. (Task 4 storage tests.)
4. **Input during a reveal or after the end.** A second Enter or more letters while tiles flip, or any key after a win or loss, must never add a guess or change the board. (Task 3 reducer tests; Task 7 input lock.)
5. **Clipboard unavailable.** `navigator.clipboard` can be missing or can reject (iOS, permissions). Copy result must fall back to showing the text selected for manual copying. (Task 7 `copyResult` behaviour, checked by hand.)

---

## File Structure

```
Makefile                      node, test, check, serve, words, guard targets
README.md                     what, quick start, layout, rules (mirror govier.uk's)
docs/setup.md                 Cloudflare/GitHub first-time setup, launch-day steps
.gitignore                    .bin/ .cache/ node_modules/ .wrangler/ .superpowers/
wrangler.jsonc                static assets Worker "games-govier-uk", directory ./site/
deploy/package.json, package-lock.json        pins wrangler 4.173.1
.github/workflows/site.yml    build (no secrets) + deploy
tools/install-node.sh         pinned Node 26.15.0 → .bin/node, .bin/npm
tools/serve.py                local server that applies site/_headers
tools/wordlists/build.mjs     SCOWL → site/five-letters/words/{answers,guesses}.js
tools/wordlists/answers-exclude.txt           hand-curated removals
tools/wordlists/SCOWL-Copyright.txt           SCOWL licence, copied from the release
tools/answers-guard.mjs       fails a PR that changes already-played answers
tools/sitecheck/              Go: main.go, check.go, check_test.go, go.mod, go.sum
tests/*.test.mjs              node --test suites for site/ logic modules
site/_headers  site/404.html  site/favicon.svg  site/og.png  site/robots.txt
site/index.html  site/home.js  site/home.css   homepage
site/games.js                 registry of games
site/shared/day.js            UK dates, puzzle numbers, midnight
site/shared/storage.js        safe JSON localStorage wrapper
site/shared/streak.js         site-wide completion log and streak
site/shared/theme-init.js     pre-paint theme class (classic script in <head>)
site/shared/pick-theme.js     pickTheme() as an ES module, for tests
site/shared/theme.js          sun/moon toggle, view transition
site/shared/effects.js        per-theme animation tables, celebrate(), reduced motion
site/shared/base.css          layout, typography, fonts, shared components
site/shared/theme.css         html.light (Sketchbook) and html.dark (Starlight)
site/shared/fonts/            woff2 + licence txt files
site/five-letters/index.html  game page
site/five-letters/logic.js    scoring, key states, reducer, share text, answerFor
site/five-letters/state.js    per-day record, stats, homepage status
site/five-letters/game.js     DOM controller: board, keyboard, dialogs, toasts
site/five-letters/game.css    game layout
site/five-letters/words/answers.js, guesses.js   generated, committed
```

---

### Task 1: Repository, pinned Node, and UK dates

**Files:**
- Create: `.gitignore`, `Makefile`, `tools/install-node.sh`, `tools/serve.py` (Python standard library only), `site/shared/day.js`, `tests/day.test.mjs`

**Interfaces:**
- Produces (in `site/shared/day.js`):
  - `export const LAUNCH_DATE = '2027-01-04'` (a placeholder; it is set to the real first-deploy date in the launch PR; see `docs/setup.md` in Task 9)
  - `ukDate(now: Date): string`, giving `'YYYY-MM-DD'` in `Europe/London`
  - `puzzleNumber(day: string, launch = LAUNCH_DATE): number`, which is 1 on launch day
  - `addDays(day: string, n: number): string`
  - `msUntilNextUkMidnight(now: Date): number`
  - `longDate(day: string): string`, for example `'Monday 21 December'`
- Produces: `make node` installs `.bin/node` and `.bin/npm`. `make test` runs `.bin/node --test 'tests/*.test.mjs'` (Task 8 adds the Go tests). `make serve` runs `python3 tools/serve.py`, which serves `site/` on port 8000 and applies the `/*` rules from `site/_headers` once that file exists, so the CSP is enforced locally.

- [ ] **Step 1: Set up the repo.**
  - Run `git init -b main` in `/Users/merlingovier/Code/games.govier.uk`.
  - Write `.gitignore`.
  - Commit the existing `docs/`, which holds the spec, the mockups and this plan, as "Add design, mockups and plan".

- [ ] **Step 2: Write `tools/install-node.sh`, modelled on `../govier.uk/tools/install-hugo.sh`.**
  - It downloads `node-v26.15.0-{darwin-arm64,linux-x64}.tar.xz` from `https://nodejs.org/dist/v26.15.0/`.
  - It verifies the download against SHA-256 hashes hard-coded in the script. Take them from that release's `SHASUMS256.txt`, and check its signature with the Node release keys if `gpg` is available.
  - It extracts the tarball and links `.bin/node` and `.bin/npm`.
  - Add the `Makefile` targets `node`, `test` and `serve`. `serve` must use HTTP rather than `file://`, because ES modules need it.
  - Run: `make node && .bin/node --version`. Expected: `v26.15.0`.

- [ ] **Step 3: Write the failing tests in `tests/day.test.mjs`.**

```js
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { ukDate, puzzleNumber, addDays, msUntilNextUkMidnight, longDate } from '../site/shared/day.js';
test('ukDate uses UK time across BST', () => {
  assert.equal(ukDate(new Date('2026-06-30T23:30:00Z')), '2026-07-01');
  assert.equal(ukDate(new Date('2026-12-31T23:30:00Z')), '2026-12-31');
});
test('puzzleNumber counts from launch', () => {
  assert.equal(puzzleNumber('2026-12-22', '2026-12-22'), 1);
  assert.equal(puzzleNumber('2027-03-29', '2026-12-22'), 98);
});
test('addDays crosses months and years', () => {
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(addDays('2027-03-01', -1), '2027-02-28');
});
test('msUntilNextUkMidnight handles GMT, BST and both changeovers', () => {
  assert.equal(msUntilNextUkMidnight(new Date('2027-03-27T23:00:00Z')), 3600000);  // GMT midnight before spring change
  assert.equal(msUntilNextUkMidnight(new Date('2027-07-01T22:30:00Z')), 1800000);  // 23:30 BST
  assert.equal(msUntilNextUkMidnight(new Date('2027-10-30T22:00:00Z')), 3600000);  // midnight still BST on 31 Oct
});
test('longDate', () => assert.equal(longDate('2026-12-21'), 'Monday 21 December'));
```

- [ ] **Step 4: Run** `make test`. Expected: FAIL, because the module isn't found.

- [ ] **Step 5: Implement `site/shared/day.js`.**
  - `ukDate`: use `Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London' })`.
  - `puzzleNumber` and `addDays`: do the arithmetic on `Date.UTC` values of the date parts, so DST can't shift the result.
  - `msUntilNextUkMidnight`: let `t = addDays(ukDate(now), 1)`. UK midnight on `t` is `Date.UTC(t)` or `Date.UTC(t) - 3600000`. Pick the earliest candidate `c` where `ukDate(new Date(c)) === t`, and return `c - now`.
  - `longDate`: format the date in UTC with the `en-GB` weekday, day and month, and remove the comma.

- [ ] **Step 6: Run** `make test`. Expected: all pass.

- [ ] **Step 7: Commit** "Add pinned Node and UK date helpers".

---

### Task 2: Word lists

**Files:**
- Create: `tools/wordlists/build.mjs`, `tools/wordlists/answers-exclude.txt`, `tools/wordlists/SCOWL-Copyright.txt`, `site/five-letters/words/answers.js`, `site/five-letters/words/guesses.js`, `tools/answers-guard.mjs`, `tests/words.test.mjs`, `tests/guard.test.mjs`
- Modify: `Makefile` (add `words` and `guard`)

**Interfaces:**
- Produces:
  - `site/five-letters/words/answers.js` → `export const ANSWERS = [ ... ]`, the schedule in play order, so puzzle *n* uses `ANSWERS[n-1]`
  - `site/five-letters/words/guesses.js` → `export const GUESSES = new Set( ... )`, which includes every answer
  - `tools/answers-guard.mjs`, exporting `checkAnswers(oldList: string[], newList: string[], launch: string, today: string): string[]` (a list of problems) and a CLI: `node tools/answers-guard.mjs <old answers.js> <new answers.js>`

- [ ] **Step 1: Write `tests/words.test.mjs`.** It covers:
  - every answer matches `/^[a-z]{5}$/`;
  - there are no duplicate answers;
  - `ANSWERS.length >= 1830`;
  - every answer is in `GUESSES`;
  - `GUESSES.size > 10000`;
  - no answer appears in `answers-exclude.txt`;
  - `GUESSES` has both `colour` and `color`.

- [ ] **Step 2: Write `tests/guard.test.mjs`.**
  - With launch `'2027-01-04'` and today `'2027-01-06'` (puzzle 3):
    - changing `old[1]` → one problem;
    - changing `old[3]` → no problems;
    - removing the last entry → one problem;
    - appending → no problems.
  - With today before the launch date, any change → no problems.

- [ ] **Step 3: Run** `make test`. Expected: FAIL, because the modules are missing.

- [ ] **Step 4: Write `tools/wordlists/build.mjs`.**
  - It downloads `https://downloads.sourceforge.net/project/wordlist/SCOWL/2020.12.07/scowl-2020.12.07.tar.gz` into `.cache/`. It verifies SHA-256 `5587667caa20c4891390c2d42dbb4d5c4c3f41bee77af1457ece3ba23fb859cc` and extracts with `tar`. Files are Latin-1.
  - **Answers:**
    - Take `final/english-words.{10,20,35,40}` and keep lines matching `^[a-z]{5}$`.
    - Drop words matching `([^s]s|ed)$` and words in `answers-exclude.txt`. Lines there are a word, an optional `# reason`, or blank.
    - Shuffle with Fisher–Yates using a seeded mulberry32 PRNG. Record the seed as a constant in the script.
  - **Guesses:** take every `final/*-words.NN` file with NN ≤ 80, keep lines matching `^[a-z]{5}$`, add the answers, and sort.
  - **Output:** write both modules with a header comment giving the source, release and licence. Write the answers one per line. Write the guesses as space-separated strings split into lines of about 100 characters.
  - Copy `scowl-2020.12.07/Copyright` to `tools/wordlists/SCOWL-Copyright.txt`.
  - **Guard against reshuffling after launch:** if `answers.js` exists and `LAUNCH_DATE <= ukDate(new Date())`, refuse to rewrite it.
  - Add the `make words` target.

- [ ] **Step 5: Curate.**
  - Run `make words` with an empty exclusion list, then read all 2,141 candidates.
  - Add to `answers-exclude.txt` every word that is any of these: offensive or crude, sensitive (illness, death, violence or slurs used as plain words), a proper noun or brand, archaic or obscure (a word an ordinary adult UK reader wouldn't know), an abbreviation, or an inflected form the filter missed (`abler`, `-ing`, `-er`/`-est` comparatives where the base word is also five letters or fewer).
  - Re-run `make words`. The answer count must be ≥ 1,830. If it isn't, extend the source levels to include `english-words.50` and curate those additions the same way.

- [ ] **Step 6: Implement `tools/answers-guard.mjs`.**
  - A problem is: any index below `puzzleNumber(today, launch)` whose word changed, or `newList.length < oldList.length`.
  - Before launch, report nothing.
  - The CLI imports both files with dynamic `import()`, reads `LAUNCH_DATE` from `site/shared/day.js`, prints the problems, and exits 1 if there are any.
  - Add `make guard OLD=<path>`.

- [ ] **Step 7: Run** `make test`. Expected: all pass. Then run `wc -c site/five-letters/words/*.js` and record the sizes in the commit message. Expect about 100 KB in total.

- [ ] **Step 8: Commit** "Add Five Letters word lists from SCOWL".

---

### Task 3: Five Letters game logic

**Files:**
- Create: `site/five-letters/logic.js`, `tests/logic.test.mjs`

**Interfaces:**
- Consumes: `ANSWERS` and `GUESSES` (Task 2).
- Produces (in `site/five-letters/logic.js`):
  - `type Mark = 'correct'|'present'|'absent'`
  - `scoreGuess(guess: string, answer: string): Mark[]`
  - `keyStates(guesses: string[], answer: string): Map<string, Mark>` (precedence correct > present > absent)
  - `answerFor(n: number): string`, which is `ANSWERS[(n - 1) % ANSWERS.length]`
  - `type Game = { answer: string, guesses: string[], current: string, status: 'playing'|'won'|'lost' }`
  - `newGame(answer: string, guesses?: string[]): Game`, which derives `status` from the guesses
  - `press(game: Game, key: string): { game: Game, event: null|'typed'|'deleted'|'too-short'|'not-a-word'|'won'|'lost'|'guessed' }`. Keys are single letters, `'Enter'` or `'Backspace'`. The function is pure and returns a new object.
  - `keyFromEvent(e: {key: string, metaKey?: boolean, ctrlKey?: boolean, altKey?: boolean}): string|null`
  - `shareText(n: number, game: Game): string`
  - `WIN_MESSAGES = ['Unbelievable!', 'Brilliant!', 'Marvellous!', 'Lovely stuff!', 'Nicely done!', 'Close shave!']`, indexed by guess count − 1

- [ ] **Step 1: Write the failing tests in `tests/logic.test.mjs`.**

```js
assert.deepEqual(scoreGuess('crane', 'spark'), ['absent','present','present','absent','absent']);
assert.deepEqual(scoreGuess('speed', 'abide'), ['absent','absent','present','absent','present']);
assert.deepEqual(scoreGuess('babes', 'abbey'), ['present','present','correct','correct','absent']);
assert.deepEqual(scoreGuess('bobby', 'abbey'), ['present','absent','correct','absent','correct']);
// keyStates: after 'crane','spark' vs 'spark' → r: 'correct', c: 'absent'
// answerFor(1) === ANSWERS[0]; answerFor(ANSWERS.length + 1) === ANSWERS[0]
// press: typing 'S' (uppercase) appends 's'; sixth letter ignored (event null); Backspace on '' → null
// press Enter with 4 letters → 'too-short', game unchanged; 'zzzzz' → 'not-a-word', current kept
// press Enter on answer → 'won', status 'won'; any key afterwards → event null, game unchanged
// six wrong valid guesses → last event 'lost'
// newGame('spark', ['crane','spark']).status === 'won'
// keyFromEvent({key:'r', metaKey:true}) === null; ({key:'c', ctrlKey:true}) === null; ({key:'a', altKey:true}) === null
// keyFromEvent({key:'A'}) === 'a'; ({key:'Enter'}) === 'Enter'; ({key:'Backspace'}) === 'Backspace'; ({key:'1'}) === null; ({key:'é'}) === null
// shareText(12, newGame('spark', ['crane','spark'])) ===
//   'Five Letters #12 2/6\n⬜🟨🟨⬜⬜\n🟩🟩🟩🟩🟩\ngames.govier.uk'
// shareText for a loss shows 'X/6'
```

- [ ] **Step 2: Run** `make test`. Expected: the logic tests FAIL.

- [ ] **Step 3: Implement `logic.js`.** `scoreGuess` runs in two passes: first mark the greens and count the remaining answer letters, then mark a yellow only while that letter's count is above zero.

- [ ] **Step 4: Run** `make test`. Expected: all pass.

- [ ] **Step 5: Commit** "Add Five Letters game logic".

---

### Task 4: Storage, stats, streaks, and the game registry

**Files:**
- Create: `site/shared/storage.js`, `site/shared/streak.js`, `site/five-letters/state.js`, `site/games.js`, `tests/state.test.mjs`

**Interfaces:**
- Consumes: `addDays`, `puzzleNumber` and `ukDate` (Task 1); `newGame`, `answerFor` and `Game` (Task 3).
- Produces:
  - `site/shared/storage.js`: `createStore(backing = globalThis.localStorage): { get(key, fallback), set(key, value) }`. It prefixes keys with `gg:v1:` and uses JSON. On a missing backing, a throw or a parse error, it falls back to an in-memory `Map`, and `get` returns `fallback`.
  - `site/shared/streak.js`:
    - `markCompleted(store, day: string): void`. It keeps the key `completions`, a sorted array of unique UK dates, trimmed to the last 400.
    - `siteStreak(store, today: string): number`. It counts consecutive completed days ending today, or ending yesterday if today isn't done yet.
  - `site/five-letters/state.js`:
    - `loadDay(store, n: number): Game`. It reads key `five-letters:day:<n>` as `{guesses: string[]}` and validates it (an array of five-letter strings, at most six). Anything invalid becomes a fresh game. The answer is always `answerFor(n)`.
    - `saveDay(store, n: number, game: Game): void`
    - `type Stats = { played, wins, dist: number[6], current, best, lastPuzzle }`, under the key `five-letters:stats`
    - `recordFinish(stats: Stats, n: number, game: Game): Stats`. It is pure and idempotent when `lastPuzzle === n`. On a win, `current` goes up by one if `lastPuzzle === n - 1` and the last game was won; otherwise it becomes 1. A loss sets `current` to 0. `best = max`.
    - `finish(store, n, game, today): Stats`. It saves the stats, calls `markCompleted` and returns the new stats.
    - `homeStatus(store, today: string): { state: 'unplayed'|'playing'|'won'|'lost', label: string, marks: Mark[][] }`. The labels are `'Play today →'`, `'In progress'`, `'Solved in N'` and `'Missed: the word was SPARK'`.
  - `site/games.js`:
    - `export const GAMES = [{ id: 'five-letters', name: 'Five Letters', blurb: 'Guess the word in six tries', path: '/five-letters/', status: homeStatus }]`

- [ ] **Step 1: Write the failing tests in `tests/state.test.mjs`.** Use a fake backing object and a backing whose methods throw.
  - **Storage:**
    - a round trip works;
    - a corrupt JSON value gives `fallback`;
    - a backing that throws on `setItem` still lets `get` return what was just `set`, from the memory fallback;
    - `createStore(undefined)` works.
  - **Streak:**
    - completions on Dec 19, 20 and 21: `siteStreak(…, '2026-12-21') === 3` and `siteStreak(…, '2026-12-22') === 3`;
    - a gap on the 20th gives 1;
    - no completions give 0.
  - **Saved days:**
    - `loadDay` with `{guesses: 'nope'}` stored gives a fresh game;
    - six-letter guesses give a fresh game;
    - a valid record is restored with the correct `status`.
  - **Stats:**
    - `recordFinish` win after win on consecutive puzzles → current 2, best 2;
    - win on puzzle 5 after a win on puzzle 3 → current 1;
    - loss → current 0, best kept;
    - calling twice for the same `n` → unchanged;
    - `dist[guessCount-1]` increments only on a win.
  - **Homepage status:** each of the four states gives the label shown above.

- [ ] **Step 2: Run** `make test`. Expected: FAIL.

- [ ] **Step 3: Implement the four modules** with the interfaces above.

- [ ] **Step 4: Run** `make test`. Expected: all pass.

- [ ] **Step 5: Commit** "Add storage, stats, streaks and game registry".

---

### Task 5: Themes, fonts, and effects

**Files:**
- Create: `site/shared/theme-init.js`, `site/shared/pick-theme.js`, `site/shared/theme.js`, `site/shared/effects.js`, `site/shared/base.css`, `site/shared/theme.css`, `site/shared/fonts/*`, `tests/theme.test.mjs`

**Interfaces:**
- Produces:
  - `theme-init.js`: a classic (non-module) script loaded in `<head>` before the CSS. It sets `document.documentElement.className` to `pickTheme(storedChoice, matchMedia('(prefers-color-scheme: dark)').matches)` and follows system changes while nothing is stored. Export `pickTheme(stored: 'light'|'dark'|null, prefersDark: boolean): 'light'|'dark'` for tests from a tiny ES module `site/shared/pick-theme.js`. `theme-init.js` duplicates those 3 lines, because a classic script can't import. A test checks that both copies agree.
  - `theme.js`:
    - `currentTheme(): 'light'|'dark'`
    - `initThemeToggle(button: HTMLButtonElement): void`. It stores the choice under the key `theme` and runs the circular reveal with `document.startViewTransition`, starting from the click point and lasting 700 ms. Without view transitions, it switches instantly.
    - It dispatches a `themechange` event on `document`.
  - `effects.js`:
    - `motionOK(): boolean`
    - `ANIM: Record<'light'|'dark', { type, flipOut(i), flipIn(i), win(i), shake, typeOpt, winOpt }>`. Take the keyframes from the mockup's `A` table. `shake` is new: light is a wobble of ±6px with a slight rotation over 400 ms; dark is a ±5px shiver with a dim glow over 400 ms.
    - `anim(theme, name, i?)`: the reduced-motion-aware accessor
    - `celebrate(container: HTMLElement, theme)`: light uses the paper scraps and dark uses the sparkles and shooting star, as in the mockup. It does nothing when `!motionOK()`.
    - `popBadge(el, theme)`
  - CSS classes the later tasks use: `.wob` (hand-drawn border), `.card`, `.tile` with `.filled`, `.correct`, `.present`, `.absent`, `.key` (with the same state classes), `.toggle`, `.toast`, `dialog.panel`, `.sky` (night-sky layer with `.twinkle` and `.moon`, hidden in light), `.doodle` (hidden in dark), and `.fx` (effects layer).
  - Colours (from the mockup):
    - light: correct `#8fd17f`, present `#f7d154`, absent `#cfc7b8`, ink `#2b2b2b`, paper `#fbf6ea`
    - dark: correct `#6ef0b4`, present `#ffd36e`, absent `#3d4270`, sky gradient `#2a2f6e` → `#14173d` → `#0a0c24`

- [ ] **Step 1: Write the failing test in `tests/theme.test.mjs`.**
  - `pickTheme('dark', false) === 'dark'`, `pickTheme(null, true) === 'dark'` and `pickTheme(null, false) === 'light'`.
  - The text of `theme-init.js` contains the same `pickTheme` body as `pick-theme.js`, after normalising whitespace.

- [ ] **Step 2: Run** `make test`. Expected: FAIL.

- [ ] **Step 3: Implement the modules and CSS.**
  - Copy the fonts and their licence files.
  - Build the CSS from the mockup's `.light` and `.dark` rules, using custom properties for the colours.
  - Add a `@media (prefers-reduced-motion: reduce)` block that stops the CSS animations (`.doodle`, `.twinkle`, `.moon`).
  - Add visible `:focus-visible` outlines in both themes.
  - Check text and tile contrast with a WCAG AA tool, and darken any colour that fails. For example, the light theme's absent tiles carry ink text.
  - View a correct, present and absent tile in greyscale (devtools rendering emulation, achromatopsia). All three must be told apart by lightness; adjust lightness, not hue, until they are.

- [ ] **Step 4: Run** `make test`. Expected: all pass.

- [ ] **Step 5: Commit** "Add Sketchbook and Starlight themes and effects".

---

### Task 6: Homepage

**Files:**
- Create: `site/index.html`, `site/home.js`, `site/home.css`

**Interfaces:**
- Consumes: `GAMES` (Task 4), `createStore`, `siteStreak`, `ukDate`, `longDate`, `initThemeToggle`, `popBadge` and `motionOK` (Tasks 1, 4 and 5).

- [ ] **Step 1: Build the page.** It matches the mockup's homepage panel:
  - the heading "Daily Puzzles", today's `longDate`, and a streak pill (`🔥 N-day streak`, hidden when N is 0);
  - a card for each `GAMES` entry, as an `<a href=path>` showing the mini five-tile strip, name, blurb and status label;
  - a badge when the state is `won` or `lost`. Won uses the light check that draws itself, or the dark glowing star. Lost uses a softer badge (`~`) without celebration;
  - one non-interactive "More games soon" card;
  - the sun/moon toggle in the top corner, with `aria-label="Switch to dark theme"` or `"Switch to light theme"`;
  - the spinning doodle star in light mode, and the sky, twinkles and moon in dark mode;
  - when a game was finished today, its badge animates with `popBadge` once per page load.
  - Use `<title>Daily Puzzles</title>`, a meta description, `og:` tags pointing at `/og.png`, and `<link rel="icon" href="/favicon.svg">`.

- [ ] **Step 2: Verify in a browser.**
  - Run `make serve`, then open `http://localhost:8000/` in light and in dark (toggle and system setting).
  - Expected: no console errors, and both themes look like the mockup's homepage.
  - In devtools, set `localStorage['gg:v1:five-letters:day:<today's n>'] = '{"guesses":["crane"]}'` and reload. Expected: "In progress".
  - Set a winning record and reload. Expected: "Solved in 1" with the animated badge.

- [ ] **Step 3: Commit** "Add the homepage".

---

### Task 7: Five Letters page

**Files:**
- Create: `site/five-letters/index.html`, `site/five-letters/game.js`, `site/five-letters/game.css`

**Interfaces:**
- Consumes: everything in Tasks 1 and 3–5: `press`, `keyFromEvent`, `scoreGuess`, `keyStates`, `shareText`, `WIN_MESSAGES`, `loadDay`, `saveDay`, `finish`, `createStore`, `ukDate`, `puzzleNumber`, `msUntilNextUkMidnight`, `ANIM`, `anim`, `celebrate`, `currentTheme` and `initThemeToggle`.

- [ ] **Step 1: Write the page and layout.**
  - **Header:** a link back to "Daily Puzzles" (`/`), the title "Five Letters" with the wavy underline in light, `#n · 21 Dec`, a `?` help button and the theme toggle.
  - **Board:** a 6×5 board as `role="grid"`. Each tile has `aria-label` set to `"S, correct"`, `"S, in the word"` or `"S, not in the word"` (or `"empty"`).
  - **Keyboard:** an on-screen keyboard (`QWERTYUIOP` / `ASDFGHJKL` / `ENTER ZXCVBNM ⌫`) of real `<button>`s, plus an `aria-live="polite"` region and a `.toast` container.
  - **Dialogs:** `<dialog class="panel">` elements for help and results. Help explains the rules and the three colours using sample tiles.
  - **Fit:** the page fits a 375×667 phone without scrolling.

- [ ] **Step 2: Implement the controller in `game.js`.**
  - **Loading:** `n = puzzleNumber(ukDate(new Date()))`, `game = loadDay(store, n)`. Render the restored rows already coloured, without flip animations.
  - **Input:**
    - Both physical keys (through `keyFromEvent`, ignored while a dialog is open) and on-screen buttons call `handle(key)`.
    - `handle` does nothing while `revealing` is true. Otherwise it calls `press`, saves, and plays the effect for the event:
      - `typed`: run the `type` animation on the tile;
      - `too-short` or `not-a-word`: run `shake` on the row and show a toast ("Not enough letters" or "Not in our word list");
      - `guessed`, `won` or `lost`: set `revealing`, flip each tile 260 ms apart (`flipOut`, then set the class, then `flipIn`), and update the key colours after each tile. When done, clear `revealing`.
  - **Win:** run `win` on the row, `celebrate(.fx, theme)` and the toast `WIN_MESSAGES[count-1]`, call `finish(...)`, and open results after about 1.6 s.
  - **Loss:** a toast with the answer in capitals, `finish(...)`, and open results after about 1.2 s.
  - **Results dialog:**
    - played, win %, current streak and best streak;
    - a distribution bar for each guess count, widths set through `element.style.width`, with today's bar highlighted;
    - a live countdown (`HH:MM:SS`) from `msUntilNextUkMidnight`;
    - a **Copy result** button that calls `navigator.clipboard.writeText(shareText(n, game))`. If that is unavailable or rejects, show the text in a read-only `<textarea>` inside the dialog, already selected, with the note "Copy this text".
  - **Returning to a finished puzzle:** show the board and open results straight away.
  - **New day:** on `visibilitychange` (visible) or `focus`, if `ukDate(new Date())` no longer equals the loaded day, `location.reload()`. Also set a `setTimeout` for `msUntilNextUkMidnight` that does the same.
  - **Theme change:** on `themechange`, the next animations use the new theme's table. Effects already playing may finish in the old style.

- [ ] **Step 3: Verify in a browser.** Run `make serve`, open `/five-letters/`, and walk through this list in both themes and with reduced motion turned on in the OS:
  - type, delete and submit a short word (shake and toast);
  - submit a non-word;
  - press Enter repeatedly during a reveal (only one guess is added);
  - press Cmd+R and Cmd+C (no letter typed);
  - win: flips, hop or pulse, confetti or sparkles, results dialog, countdown ticking, Copy result pasted correctly;
  - reload mid-game (the board is restored);
  - reload after finishing (results open);
  - go to `/` (card shows "Solved in N" with the badge);
  - in devtools, make `navigator.clipboard.writeText` reject (the textarea fallback appears);
  - set a record for puzzle `n-1` and none for `n` (a fresh board);
  - use a screen reader (VoiceOver) to announce a revealed row.

  Expected: every item behaves as described, with no console errors. Task 8 re-runs this with the CSP applied.

- [ ] **Step 4: Commit** "Add the Five Letters page".

---

### Task 8: Site check, headers, and the remaining pages

**Files:**
- Create: `tools/sitecheck/{main.go,check.go,check_test.go,go.mod,go.sum}`, `site/_headers`, `site/404.html`, `site/favicon.svg`, `site/og.png`, `site/robots.txt`
- Modify: `Makefile` (`test` also runs `go -C tools/sitecheck test -count=1 ./...`; `check` runs `go -C tools/sitecheck run . -site ../../site`)

**Interfaces:**
- Produces: `Check(siteDir string) ([]string, error)`. Each problem is reported as `path: message`. Follow the structure of `../govier.uk/tools/sitecheck` and use `golang.org/x/net/html`.

- [ ] **Step 1: Write the failing table tests in `check_test.go`.** Each case is a temporary site directory with one problem, and expects exactly one problem:
  - inline `<script>alert(1)</script>`;
  - a `<style>` element;
  - a `style="..."` attribute;
  - an `onclick=` attribute;
  - an `href="javascript:..."`;
  - a `<script src="https://cdn.example/x.js">`;
  - a `<link rel=stylesheet href="//x.com/a.css">`;
  - an `<img src="http://x/y.png">`;
  - a local `src` or `href` pointing to a missing file;
  - a CSS `url(https://…)`;
  - a CSS `@import` of a remote file;
  - a JS `import … from 'https://…'` or a bare-name `import … from 'lodash'`;
  - a JS `fetch('https://…')`;
  - `_headers` missing, or its CSP line different from the Global Constraints value.

  A clean site (one page, one local script and stylesheet, `<a href="https://govier.uk">`, and a correct `_headers`) must give zero problems.

- [ ] **Step 2: Run** `make test`. Expected: the Go tests FAIL.

- [ ] **Step 3: Implement `check.go`.**
  - Walk `site/` and parse every `.html` file.
  - Scan `.css` files with a `url(` regex and `.js` files with an import and `fetch` regex.
  - Local references resolve relative to the file, or to `site/` when they start with `/`. `/` resolves to `index.html`, as do paths ending in `/`.

- [ ] **Step 4: Add the remaining files.**
  - `site/_headers`: the exact header lines.
  - `404.html`: on-theme, with a "Back to Daily Puzzles" link.
  - `favicon.svg`: a single hand-drawn five-tile glyph that works on light and dark tabs.
  - `og.png`: 1200×630 in the Sketchbook style, exported once.
  - `robots.txt`: allow all.

- [ ] **Step 5: Run** `make test && make check`. Expected: pass with no output from sitecheck.
  - Then run `make serve`, which now applies `_headers`. Open both pages and play a full game in each theme. Expected: no CSP errors in the console.

- [ ] **Step 6: Commit** "Add site check, headers, 404 and icons".

---

### Task 9: Pipeline, deploy config, and docs

**Files:**
- Create: `.github/workflows/site.yml`, `wrangler.jsonc`, `deploy/package.json`, `deploy/package-lock.json`, `README.md`, `docs/setup.md`

**Interfaces:**
- Consumes: the `make node`, `test`, `check` and `guard` targets.

- [ ] **Step 1: Write `wrangler.jsonc`.** Copy `../govier.uk/wrangler.jsonc` with `"name": "games-govier-uk"` and `"directory": "./site/"`. Keep `workers_dev: false`, `preview_urls: false`, `not_found_handling: "404-page"` and `html_handling: "auto-trailing-slash"`. Workers static assets reads `_headers` itself and doesn't serve it, as on govier.uk.

- [ ] **Step 2: Write `deploy/package.json`**, pinning `wrangler` `4.173.1` as govier.uk does. Run `.bin/npm --prefix deploy install --ignore-scripts` to create the lockfile.

- [ ] **Step 3: Write `.github/workflows/site.yml`.** Copy govier.uk's workflow, with the same action hashes, `permissions: contents: read`, timeouts, environment and concurrency.
  - **`build` job (never sees secrets):**
    - checkout;
    - `setup-go` with `go-version-file: tools/sitecheck/go.mod`;
    - `make node`, `make test` and `make check`;
    - on `pull_request` only: `git fetch --depth=1 origin "$GITHUB_BASE_REF"`, `git show FETCH_HEAD:site/five-letters/words/answers.js > "$RUNNER_TEMP/old-answers.js"` (skipping if the file doesn't exist on the base), then `make guard OLD="$RUNNER_TEMP/old-answers.js"`;
    - upload `site/` as the artifact.
  - **`deploy` job:** as in govier.uk, but `make node` replaces `setup-node`, and it runs `.bin/npm ci --ignore-scripts --prefix deploy`.

- [ ] **Step 4: Write `README.md` and `docs/setup.md`, modelled on govier.uk.**
  - **README:** quick start (`make node`, `make serve`, `make test`, `make check`), the "where things are" table, how to add a game (a folder, an entry in `games.js`, links from the homepage are automatic), and the rules to keep (govier.uk's rules plus the append-only answers rule).
  - **`docs/setup.md`:**
    - a separate Cloudflare token for this repo with the `Edit Cloudflare Workers` policy. Note that it can also overwrite the govier.uk Worker, and that it should be revoked alone if it leaks;
    - the `production` environment and its secrets;
    - attaching `games.govier.uk` as the Worker's Custom Domain;
    - branch protection;
    - the **launch-day steps:** set `LAUNCH_DATE` to the UK date of the first deploy in the PR that goes live, and never change it afterwards;
    - how to extend or edit the answer list after launch (append only, or replace a future entry).

- [ ] **Step 5: Run** `make test && make check`. Expected: pass. Then run `actionlint .github/workflows/site.yml` if it's available. Expected: no findings.

- [ ] **Step 6: Commit** "Add pipeline, deploy config and docs".
  - Stop here. Do not create the GitHub repo, push, add secrets or deploy. Those wait for Merlin.
