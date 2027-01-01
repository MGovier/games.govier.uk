# games.govier.uk

The source of [Daily Puzzles](https://games.govier.uk): small brain games
with a new puzzle every day: Five Letters, a five-letter word game,
Sorted, where you sort sixteen tiles into four hidden groups, One Line,
where you fill a grid with a single line, and Mini Crossword, a six-by-six
crossword, Squiggle, where you trace words that fit a theme along bending
lines, and Ten Stories, a quick quiz inspired by the news. A calendar in each game shows the days you've finished and opens any you missed. Progress is
saved only in the visitor's browser. The site counts how many times each game
is started and finished each day, by country and by phone or computer, and
keeps nothing about who played.

The site is hand-written HTML, CSS and JavaScript modules served as static
files by Cloudflare Workers. There is no build step, and the only server-side
code is in `worker/`, which keeps those daily totals and returns them for
a page nothing links to.

## Quick start

You need macOS (Apple silicon) or x86-64 Linux, `make`, `curl`, Python 3 and
Go. Node is installed by `make node`, so you don't need it on your system.

```sh
make node    # install the pinned, checksum-verified Node to .bin/
make serve   # preview at http://localhost:8000, with the real security headers
make test    # test the game logic and the checker
make check   # check the site against the rules below
```

Run `make test` and `make check` before opening a pull request.

## Where things are

| Path | Contents |
|---|---|
| `site/` | The whole site, served as it is |
| `site/index.html`, `home.js`, `home.css` | The homepage |
| `site/games.js` | The list of games shown on the homepage |
| `site/shared/` | Dates, storage, streaks, statistics, the calendar, themes, effects, styles and fonts |
| `site/five-letters/` | The word game: `logic.js` and `press.js` (rules), `state.js` (progress), `game.js` (page) |
| `site/five-letters/words/` | Generated word lists. `answers.js` is the play schedule |
| `site/sorted/` | The grouping game: `schedule.js`, `puzzles/` (hand-written, a file for each month), `logic.js`, `state.js`, `game.js` |
| `site/one-line/` | The path game: `puzzles.js` (the generated schedule), `logic.js`, `state.js`, `game.js` |
| `site/mini-crossword/` | The crossword: `schedule.js`, `puzzles/` (hand-written, a file for each month), `logic.js`, `state.js`, `game.js` |
| `site/squiggle/` | The word-tracing game: `schedule.js`, `puzzles/` (generated from hand-written themes, a file for each month), `logic.js`, `state.js`, `game.js` |
| `site/ten-stories/` | The news quiz: `quizzes.js`, `quizzes/` (a JSON file for each day), `specials/` (hand-written quizzes for days like Christmas), `logic.js`, `state.js`, `game.js` |
| `site/stats/` | The page that shows the daily totals, which nothing links to |
| `tools/quizzes/` | Checks Ten Stories' quizzes, and that a change to one changes nothing else |
| `tools/puzzles/` | `make puzzles` and `make crosswords`, which print Sorted puzzles and crosswords for review |
| `tools/crosswords/` | `make crossword-grids`, which fills grids around a theme, and its word list |
| `tools/one-line/` | `make one-line`, which generates, checks and grades One Line's puzzles |
| `tools/squiggle/` | `themes.txt`, Squiggle's hand-written themes, and `make squiggle`, which fits them into grids |
| `site/_headers` | Security headers, including the Content Security Policy |
| `worker/` | `count.js`, which adds to the daily totals, `stats.js`, which returns them, and the table they are kept in |
| `tests/` | Tests for the logic modules, run with Node's built-in test runner |
| `tools/wordlists/` | The word-list generator, its exclusion list and the SCOWL licence |
| `tools/answers-guard.mjs` | Stops a change to answers that have already been played |
| `tools/sitecheck/` | Go program that checks the site, and its tests |
| `tools/serve.py` | Local server that applies `_headers` |
| `wrangler.jsonc`, `deploy/` | Cloudflare configuration and the pinned Wrangler |
| `.github/workflows/site.yml` | Test, check and deploy pipeline |
| `docs/setup.md` | Account setup, launch, the answer list, updates and recovery |

## Adding a game

1. Create a folder under `site/`, for example `site/number-grid/`, with its
   `index.html`. Copy the head of `site/five-letters/index.html`: the
   theme script, stylesheets, icon and theme toggle. List every module the
   page's script imports as a `modulepreload` link; `make test` prints the
   right list if it's wrong.
2. Add an entry to `GAMES` in `site/games.js`. `status(store, today)`
   returns `{ state, label, marks }` for the homepage card, where `state`
   is `unplayed`, `playing`, `won` or `lost`.
3. Keep the rules in pure modules with tests in `tests/`, as Five Letters
   does. Save games with `saveGame` from `site/shared/game-stats.js`, which
   records the finish date, counts the homepage streak and adds to the daily
   totals, and work out statistics with its `summarise`. Add the game's folder
   to `GAMES` in `worker/count.js`.
4. Choose the puzzle with `chosenDay` from `site/shared/day.js`, and add the
   calendar: write a `dayState(store, n)` and call `initCalendar` from
   `site/shared/calendar.js`.
5. If the puzzles are big, as Sorted's are, keep them in a file for each month
   with `createSchedule` from `site/shared/schedule.js`. The calendar and
   statistics must then work from saved games alone, as only the months in use
   are loaded. Give the game's `schedule` in `site/games.js`, add
   `preload-month.js` to the page, and add a cache rule to `site/_headers`.

## Seasonal decorations

For three days around each holiday (the day before, the day and the day after,
by UK date) the site gets a greeting, a themed icon, drifting decorations and
matching win effects. The holidays are New Year, Valentine's Day, Easter
Sunday, Halloween, Bonfire Night and Christmas.

To preview one, add `?season=` and its name to a page's address, such as
`/?season=halloween`. The names are `new-year`, `valentines`, `easter`,
`halloween`, `bonfire` and `christmas`.

To add one, put its dates in `site/shared/season-init.js`, its greeting and
colours in `season.js`, its pictures in `season.css`, and `<name>.svg` and
`<name>-bit.svg` in `site/shared/seasons/`.

## How it is published

Every pull request runs the `build` job, which tests and checks the site and
compares the answer list and the other games' puzzles with `main`'s. Merging to `main`
runs it again, then the `deploy` job uploads that exact `site/` to Cloudflare.
`main` accepts changes only through pull requests, so merging is publishing.
The nightly news quiz [merges itself](docs/setup.md#the-news-quiz) once its checks
pass; everything else waits for a person.

## Rules to keep

- **Nothing inline.** No inline scripts or styles, `style` attributes or `on*`
  attributes. The Content Security Policy blocks them. Scripts can set
  `element.style` and call `element.animate()`.
- **Nothing from other sites.** Scripts, styles, fonts and images are served
  from this site. Ordinary links to other sites are fine.
- **Count games, not people.** Only daily totals are kept. Never store or log
  an IP address, a user agent, an ID or a single visit.
- **No npm in the site or its tests.** npm is used only in `deploy/`, for
  Wrangler.
- **Pin everything.** GitHub Actions use full commit hashes, and downloads are
  checked against a checksum.
- **Protect the Cloudflare token.** Only the final deploy step may see it.
  Never give secrets to the `build` job, which runs code from pull requests.
- **Played puzzles never change.** `LAUNCH_DATE` in `site/shared/day.js`,
  `SORTED_LAUNCH` in `site/sorted/schedule.js`, `ONE_LINE_LAUNCH` in
  `site/one-line/puzzles.js`, `CROSSWORD_LAUNCH` in
  `site/mini-crossword/schedule.js` and `SQUIGGLE_LAUNCH` in
  `site/squiggle/schedule.js` are fixed, and the answer list and the
  puzzle lists only grow. See [the answer list](docs/setup.md#the-answer-list),
  [Sorted puzzles](docs/setup.md#sorted-puzzles),
  [One Line puzzles](docs/setup.md#one-line-puzzles),
  [crosswords](docs/setup.md#crosswords) and
  [Squiggle puzzles](docs/setup.md#squiggle-puzzles).
- **A quiz changes on its own.** A pull request that adds or corrects a Ten
  Stories quiz may change nothing else. See [the news quiz](docs/setup.md#the-news-quiz).
- **Assume everything is public.** This repository is public, including every
  pushed branch and the upcoming answers.

If a check fails, fix the cause. Do not weaken the check or loosen the
security headers to make it pass.

The word lists come from [SCOWL](http://wordlist.aspell.net/) by Kevin
Atkinson and others; see `tools/wordlists/SCOWL-Copyright.txt`. The fonts are
Bricolage Grotesque and Atkinson Hyperlegible Next; their licences are in
`site/shared/fonts/`.
