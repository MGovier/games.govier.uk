# games.govier.uk: daily brain games site — design

Date: 2026-12-21 · Status: approved

## Intent

A small site at **games.govier.uk** offering a growing set of daily "brain
game" puzzles. Each game has one puzzle per day, the same for everyone. The
homepage lists the games as buttons and shows, for each, whether you have
completed it today. It is for Merlin (and whoever they share it with) to play
as a daily habit, so it should feel delightful to come back to: whimsical,
polished, full of small animations and celebratory effects.

The first game is a five-letter word-guessing game in the style of Wordle.

## Goals

- Homepage: today's date, a streak, and a card per game showing today's
  status (unplayed / in progress / solved or failed, with the result).
- Five-letter word game: six guesses, green / yellow / grey feedback, on-screen
  and physical keyboard, one shared answer per day, stats, copyable emoji
  result.
- Two themes that follow the device's light/dark setting, with a manual
  sun/moon toggle that is remembered in the browser:
  - **Light: "Sketchbook"** — hand-drawn wobbly ink outlines, chunky offset
    shadows, tilted paper cards on a dotted cream background, a spinning
    doodle star. Letters *stamp* in; reveal is a paper flip with a slight
    wobble; winning tiles hop; win effect is falling paper-scrap confetti and a
    self-drawing check mark on the homepage card.
  - **Dark: "Starlight"** — deep indigo night sky with twinkling stars and a
    bobbing crescent moon, glassy cards, glowing tiles. Letters *shimmer* in
    from a blur; reveal is a bright flip; winning tiles pulse with light; win
    effect is rising sparkles plus a shooting star, and a glowing star badge
    on the homepage card.
  - Switching by hand plays a circular reveal spreading from the toggle (View
    Transitions API; instant switch where unsupported).
- Adding a new game later is a matter of adding a folder and one registry
  entry; the homepage needs no other changes.

The approved look is captured in `docs/superpowers/mockups/light-dark.html`
(open it in a browser). It is the visual reference, not code to copy.
`styles.html` beside it shows the three directions that were considered.

## Non-goals (v1)

- Accounts, sign-in, or syncing progress between devices. Progress lives only
  in the browser (`localStorage`). Clearing site data loses it; that is
  accepted.
- Leaderboards, sharing beyond copying text, notifications.
- Hard mode, archive of past puzzles, offline/PWA install.
- Any game other than the word game.

## Anti-goals

- **Not a copy of Wordle.** No "Wordle" name, no NYT look, layout colours or
  assets, and not the NYT answer list. The mechanic is fine; the identity must
  be our own.
- No tracking, analytics, third-party scripts, fonts or images. Nothing is
  sent to any server.
- Effects must never get in the way of playing: animations are short, input
  is never blocked longer than the reveal, and everything respects
  `prefers-reduced-motion`.

## Constraints

Mirror the conventions of the existing `govier.uk` repo (see its README):

- **Static files only**, served by Cloudflare Workers static assets (no Worker
  script), as a separate Worker named for this site. The `games.govier.uk`
  custom domain is attached in the Cloudflare dashboard so the deploy token
  needs no DNS permissions.
- **Strict Content Security Policy** in `_headers`, same as govier.uk:
  `default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self';
  font-src 'self'; connect-src 'self'; manifest-src 'self'; base-uri 'none';
  form-action 'none'; frame-ancestors 'none'`, plus HSTS, nosniff,
  Referrer-Policy and Permissions-Policy. So: no inline `<script>`/`<style>`,
  no `style=` or `on*=` attributes in HTML. (Setting styles from JS through
  `element.style` and the Web Animations API is allowed by CSP and is how the
  effects should be done.)
- **Nothing from other sites.** Self-host the fonts: Bricolage Grotesque
  (headings, tiles) and Atkinson Hyperlegible Next (body), copied with their
  licence files from `govier.uk/assets/fonts/`.
- **No npm in the site itself.** npm only in `deploy/` for a pinned Wrangler,
  as in govier.uk.
- **Pin everything.** GitHub Actions by full commit hash; tool downloads
  checksum-verified.
- **Public repo** (`MGovier/games.govier.uk`). Merging to `main` is publishing,
  via the same two-job pipeline as govier.uk: a `build` job with no secrets,
  then a `deploy` job that is the only place the Cloudflare token is visible.
- Works on current Safari (iOS and macOS), Chrome and Firefox, phone first.

## Approaches considered

1. **Plain HTML, CSS and JavaScript modules, no build step** *(chosen)*.
   Each page is a static HTML file loading ES modules and CSS from the same
   origin. Fits the CSP, needs no toolchain, trivially deployable, and the
   games are small enough that a framework adds nothing.
2. **Hugo, like govier.uk.** Shared templates would help the homepage a
   little, but the games are interactive JS apps, not content; Hugo would add
   a toolchain for almost no benefit.
3. **A JS framework with a bundler (Svelte/React + Vite).** Nicer component
   ergonomics but needs npm in the build, which the govier.uk rules forbid and
   which widens the supply-chain surface for a tiny site.

Merlin approved approach 1 and browser-only progress.

## The design

### Site structure

```
/                       homepage
/five-letters/          the word game
/shared/                theme CSS, fonts, theme toggle, storage, date, effects
/games.js               registry of games
```

`games.js` exports a list of entries, each: `id`, `name`, `blurb`, `path`,
and a function the homepage calls to get today's status for that game
(read from storage). The homepage renders one card per entry, plus the theme
toggle and streak.

### Daily puzzle and dates

- The "day" is the **UK calendar date** (`Europe/London`), so everyone gets
  the same puzzle at the same moment, rolling over at UK midnight.
- Puzzle number = days since the launch date + 1 (#1 on launch day).
- The answer list **is the schedule**: it is stored already shuffled, and
  puzzle *n* uses entry *n*. So no word repeats until the list runs out, and
  the order is easy to test. The answer list is in the shipped JS; anyone can
  read the source to cheat, and that is accepted.
- If the page is left open past midnight, the next visit/focus shows the new
  day.

### Word lists

Source: **SCOWL** (Spell Checker Oriented Word Lists, Kevin Atkinson,
release 2020.12.07, from wordlist.aspell.net / SourceForge), under an MIT-like
licence. Commit its `Copyright` file beside the lists, and record the release,
download URL and SHA-256 hash. Both lists are generated once by a script that
is committed with them; the site loads the generated files, not SCOWL.

- **Answers:** five-letter, a–z words from SCOWL size levels ≤ 40 (common
  words) in the `english` category only. That category holds the spellings
  shared by every variant, so words like *humor*/*humour* never qualify. Drop
  words ending in a single *s* (plurals and verb forms; keep words like
  *glass*) and in *-ed*. This leaves 2,141 candidates. Curate by hand to
  remove offensive, sensitive, obscure, archaic or proper-noun words, and
  record each removal in a committed exclusion list so the result can be
  regenerated. The target is at least **1,830 answers (five years)**. The
  order is shuffled once, with a fixed seed recorded in the script, and
  committed.
- **Valid guesses:** five-letter, a–z words from SCOWL size levels ≤ 80, in
  every spelling category (english, american, british, british_z, canadian,
  australian): about 11,200 words. Add every answer. Rude words may be
  accepted as guesses, but they are never answers.
- **No repeats, enforced by tests:**
  - the answer list has no duplicates;
  - it holds at least 1,830 entries;
  - every answer is also a valid guess.
- **Once live, the answer list is append-only.** Never remove or reorder an
  entry that has already been played or is scheduled. To retire a word
  before its day, replace that entry with a fresh word that isn't in the list
  yet. To extend the schedule, add words to the end.

### Word game rules and behaviour

- Six rows of five. Type with the on-screen keyboard or physical keyboard
  (letters, Enter, Backspace).
- Enter on an incomplete row, or a word not in the valid list: the row shakes
  (theme-appropriate) and a short toast explains; no guess is used.
- Scoring handles repeated letters correctly: greens first, then yellows only
  up to the remaining count of that letter in the answer.
- The keyboard shows the best state seen for each letter (green > yellow >
  grey).
- Win or six misses ends the day's game. On a loss the answer is revealed.
- After the game: a results panel with played, win %, current and best
  streak, a guess-distribution bar chart, a countdown to the next puzzle, and
  **Copy result** which copies e.g.

  ```
  Five Letters #12 3/6
  ⬜🟨⬜⬜⬜
  🟨⬜🟩⬜🟨
  🟩🟩🟩🟩🟩
  games.govier.uk
  ```
- Reloading mid-game restores the board as it was.

### Progress and storage

- All state in `localStorage`, versioned key prefix (e.g. `gg:v1:`):
  - per game per day: guesses and outcome;
  - per game: aggregate stats (played, wins, distribution, current/best
    streak, last completed puzzle number);
  - theme choice (`light` / `dark` / unset = follow device).
- If storage is unavailable (private mode quirks), the game still plays; it
  just won't remember.
- **Homepage streak:** consecutive UK days on which you completed (won or
  lost) at least one game. A per-game streak lives in that game's stats.
- Homepage card states: *Play today →* / *In progress* / *Solved in N* with
  badge / *Missed — the word was …* with a gentler badge.

### Themes and effects

- Theme is decided before first paint (a tiny external script in `<head>`
  sets a class on `<html>` from storage or `prefers-color-scheme`) so there
  is no flash.
- Both themes share all layout and markup; they differ in CSS (colours,
  borders, shadows, backgrounds) and in a small table of animation
  definitions per theme (type-in, flip out/in, win, invalid-row shake,
  confetti/sparkle effect, badge appearance), as in the mockup.
- With `prefers-reduced-motion: reduce`: no confetti, sparkles, spinning or
  bobbing; flips become quick fades; colours still change.

### Accessibility

- Text and tile colours meet WCAG AA contrast in both themes; green / yellow
  / grey must stay distinguishable for common colour blindness (also
  differentiated by tile shading/border, not hue alone).
- Board tiles expose their letter and state to screen readers (e.g. "S,
  correct"), announced politely after each reveal; toasts are live regions.
- Everything reachable by keyboard; visible focus.

## Decided by Merlin

- Site at games.govier.uk; homepage of game buttons with today's completion.
- First game: a Wordle-style five-letter word game.
- Progress in the browser only; no accounts.
- Look: Sketchbook in light mode, Starlight in dark mode, following the
  device, with the animations and effects shown in the mockup.
- Names: the site is **Daily Puzzles**, the first game is **Five Letters**
  (slug `five-letters`). These are final; ids and storage keys use them.
- Deploy key: a separate Cloudflare API token for this repo (not shared with
  govier.uk), so each can be revoked alone. Accepted that Cloudflare cannot
  scope it to one Worker; setup docs should say so.

## My calls (correctable)

- Plain HTML/CSS/JS, separate public repo, deployed exactly like govier.uk.
- UK date for the daily rollover; one shared answer per day.
- Sun/moon toggle remembered in the browser.
- Homepage streak counts days with any game completed.
- Copy-result text format above.
- **Launch date:** puzzle #1 is the UK date of the first deploy. The
  constant is set to that date in the change that first goes live, and never
  changed afterwards (it would renumber puzzles and break saved progress).
- **Where the build stops:** a committed local git repo with passing tests
  and checks, plus setup docs. Creating the GitHub repo, pushing, setting
  secrets and the first deploy are outward-facing steps done only once Merlin
  says so.

## Left to the builder

- File and module layout within the structure above; storage schema details.
- The hand-curation pass of the answers, and the shuffle seed.
- Animation timings and easing, matching the mockup's feel.
- How to test: game logic (scoring, dates, puzzle selection, stats/streaks)
  must have automated tests that run in CI without npm packages (e.g. Node's
  built-in `node --test`), plus a site check in the spirit of govier.uk's
  `sitecheck` that fails on inline scripts/styles or off-site references.
- 404 page, favicon and social preview image in the site's style.
- Setup docs for the Cloudflare Worker, domain and GitHub secrets, modelled
  on govier.uk's `docs/setup.md`.
