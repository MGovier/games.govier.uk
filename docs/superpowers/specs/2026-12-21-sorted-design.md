# Sorted: a daily grouping puzzle — design

Date: 2026-12-21 · Status: approved

## Intent

The second game on Daily Puzzles. You get a 4×4 grid of sixteen words or
short phrases and sort them into four hidden groups of four. Merlin's friends
play it: all in the UK, aged 30–40, into games (online and board games),
technology, big cultural memes and a bit of sport.

**The puzzles are what matter most.** A good one is hard in the right way.
Several tiles seem to fit two or three groups, only one way of splitting all
sixteen works, and the "oh, *that's* the link" moment comes from things the
players actually know and care about. The code is small and follows Five
Letters. Most of the effort goes into writing the puzzles.

## Goals

- A daily puzzle, the same for everyone, at `/sorted/`, listed on the homepage
  with today's status, counting towards the site streak.
- Rules: tap four tiles and press **Submit**. A correct group locks into a
  coloured band at the top of the grid showing its theme. A wrong guess costs
  one of four lives. If three of your four tiles belong together you're told
  "One away…". **Shuffle** rearranges the remaining tiles; **Deselect**
  clears your selection. Submitting a set of four you've already tried costs
  nothing and says so.
- Running out of lives ends the game. The groups you didn't find are revealed
  one by one, so you always see the full answer.
- Each puzzle's four groups have four difficulty levels, one of each, shown by
  colour as a heat scale: **mild 🟨, warm 🟧, hot 🟥, devious 🟪**.
- After the game: played, win %, current and best streak, a mistakes chart
  (won with 0, 1, 2 or 3 mistakes, or lost), a countdown, and **Copy result**:

  ```
  Sorted #12 · 1 mistake
  🟨🟨🟨🟨
  🟧🟥🟧🟧
  🟧🟧🟧🟧
  🟥🟥🟥🟥
  🟪🟪🟪🟪
  games.govier.uk
  ```
- Reloading mid-game restores the solved groups, lives, guesses and the tile
  order.
- A first batch of **90 puzzles** (about three months), which Merlin reviews
  before launch. More are added in later batches.

## Non-goals

- Making puzzles on the fly or from a theme bank. Every puzzle is written by
  hand.
- An archive of past puzzles, hints, hard mode, or puzzles sent in by players.
- Anything already out of scope for the site: accounts, sync, leaderboards.

## Anti-goals

- **Not a copy of the NYT game or *Only Connect*.** Neither name is used
  ("Connections", "Connecting Wall"), and neither look: no NYT layout or
  colour order (yellow, green, blue, purple), and no *Only Connect* blue
  wall, hieroglyphs or timer. Our identity is the site's own Sketchbook and
  Starlight themes and the heat scale.
- Puzzles that are hard because they're **obscure, not clever**: a group that
  needs specialist knowledge to spot at all, or a "link" so loose that
  players feel cheated when it's revealed.
- **Ambiguous puzzles:** two different ways of splitting the sixteen that
  both hold up. Every puzzle has exactly one sensible solution.
- **Wrong facts.** One misspelt Tube station undermines the whole game.
- Anything mean, political, about tragedies, or likely to land badly in a
  group chat.

## Constraints

Everything in the site design (`2026-12-21-games-site-design.md`) and the
README rules applies: static files only, strict CSP (nothing inline), nothing
from other sites, no npm, phone first, both themes, `prefers-reduced-motion`
respected, and played puzzles never change.

## Approaches considered

1. **Hand-written puzzles in a JS data module, game built like Five Letters**
   *(chosen)*. `site/sorted/puzzles.js` is the schedule: puzzle *n* is entry
   *n*, append-only once played, protected by the same CI guard. Pure rules in
   `logic.js`, progress in `state.js`, the page in `game.js`, all tested with
   `node --test`. It reuses everything the site already has and keeps every
   puzzle reviewable as text in a pull request.
2. **Puzzles as JSON fetched at runtime.** The CSP allows it, but it adds a
   loading state and an error path for no gain; the data is small.
3. **Generating puzzles from a bank of themes.** It could produce years of
   puzzles, but red herrings only work when the sixteen tiles are chosen
   together, on purpose. Generated puzzles would be flat or ambiguous, which
   misses the point of the game.

Merlin approved the game as described (name, rules, heat colours, first batch
of 90, review before launch).

## The design

### Site structure

```
/sorted/index.html      page (head copied from five-letters)
/sorted/game.css
/sorted/game.js         drawing, input, animations, results
/sorted/logic.js        rules: guesses, one-away, win/lose, share text
/sorted/state.js        saved progress, stats, homepage status
/sorted/puzzles.js      the schedule
```

Plus an entry in `site/games.js`. The homepage card's mini preview is
currently five Five-Letters tiles. It becomes per game: for Sorted, four small
squares that fill with the heat colours of the groups solved so far, in the
order you solved them.

### Puzzle numbering

Sorted has its own launch date, `SORTED_LAUNCH` (exported from
`site/sorted/puzzles.js`). It is set to the UK date of Sorted's first deploy in
the change that goes live, and never changes after that. Puzzle number =
`puzzleNumber(day, SORTED_LAUNCH)` (the function already takes a launch date).
Five Letters' numbering is unaffected.

If the schedule runs out, the page says new puzzles are on the way and the
homepage card says "Back soon". It must not crash or repeat a puzzle.
`docs/setup.md` records when the current batch ends.

### Puzzle data

```js
export const SORTED_LAUNCH = '2027-01-04';
export const PUZZLES = [
  {
    groups: [
      { level: 1, theme: 'Tube stations', tiles: ['TEMPLE', 'OVAL', 'MONUMENT', 'BANK'] },
      { level: 2, theme: 'MMO slang', tiles: ['TANK', 'AGGRO', 'RAID', 'WIPE'] },
      { level: 3, theme: 'Pool and snooker terms', tiles: ['BREAK', 'KISS', 'PLANT', 'RACK'] },
      { level: 4, theme: '___ cake', tiles: ['ANGEL', 'POUND', 'CUP', 'FISH'] },
    ],
    notes: 'ANGEL is a Tube station but cake needs it. BANK is a pool shot but Tube needs it.',
  },
  // ...
];
```

- `notes` is for the reviewer: the red herrings and why the solution is
  unique. It ships (everything is public anyway) but the game doesn't show it.
- Tiles are stored in capitals, exactly as displayed.
- The starting tile order is a shuffle seeded by the puzzle number, so it is
  the same on every reload and for everyone, and never shows a group in a
  row.

### Content rules (the important part)

**Shape**, enforced by tests:
- exactly 4 groups of 4 tiles, levels 1–4 once each;
- 16 different tiles, compared case- and space-insensitively;
- each tile at most 16 characters including spaces, no word in it longer than
  10 letters, so it fits a 320px-wide phone in two lines (11 was measured
  and does not fit at a readable size);
- no tile appears again within 30 puzzles; no theme text repeats exactly within
  14 puzzles;
- the list only grows, and played puzzles never change (the CI guard extended
  to Sorted).

**Craft**, checked by the writer and then by Merlin's review:
- **Exactly one solution.** For every tile that could fit another group, the
  notes say why it can't go there. Usually the other group already has its
  four and needs nothing else, or the herring is needed where it is.
- **At least two red herrings per puzzle.** These are tiles that plausibly fit
  a group they aren't in. The best puzzles have a fifth candidate for a theme
  ("five Tube stations on the board").
- **A difficulty curve.** Mild: a plain category most people get. Warm: a
  category that needs a bit of knowledge or has a herring. Hot: narrower
  knowledge, or a category hidden by overlaps. Devious: wordplay or a lateral
  link, such as `___ cake`, hidden words, homophones, things before or after a
  word, rhyming slang, or letters that make another word.
- **Fair for this group.** Any 30–40-year-old UK player who knows the topic
  should recognise a mild or warm group. Hot and devious groups may lean on one
  interest (WoW, board games, football) but must be gettable by elimination
  when the other three groups are found.
- **Variety.** No puzzle has two groups from the same field (e.g. two sports
  groups). Across a batch, the fields are balanced (below), and no field
  appears in more than about one puzzle in three.
- **Correct facts.** Names are spelt as the official source has them: the Tube
  map, the club's own name, the show's credits. Avoid categories whose
  membership is disputed or has changed recently, unless the theme says which
  version it means (e.g. "Original Gladiators").
- **British English and UK references.** "Football" means football.

**Fields to draw from** (not exhaustive). The players' interests set the
weighting: games and tech most often, then UK TV and memes, music, sport and
places.

- *Games:* WoW and MMO terms, board games (Catan, Ticket to Ride, Pandemic,
  Carcassonne), board game pieces and actions, Pokémon types and moves,
  Minecraft blocks, Mario Kart items, Counter-Strike maps, chess terms,
  speedrun/esports slang, consoles, classic arcade games, Monopoly squares,
  Cluedo rooms and weapons.
- *Tech:* programming languages, keyboard keys, Linux commands, file
  extensions, Apple product names, Git commands, HTTP status words, tech
  company code names, things that were once Google products.
- *UK TV and culture:* Bake Off, Gladiators (original and reboot), The
  Traitors, Line of Duty, Only Fools and Horses, Blue Peter, Taskmaster,
  Countdown, Fawlty Towers, Thunderbirds, Grange Hill, UK chocolate bars,
  crisp flavours, Greggs menu, shipping forecast areas, Eurovision, Pot
  Noodle flavours, 90s and 2000s toys.
- *Memes and internet culture:* famous memes, viral videos, internet slang,
  Among Us, Rickroll and friends, Twitter/X history, emoji names.
- *Music:* bands, Britpop, song titles, lyrics, Eurovision entries, festival
  names, Now That's What I Call Music era hits.
- *Sport (light):* European football clubs, Premier League grounds and
  nicknames, darts player nicknames, F1 circuits, snooker and pool terms, golf
  terms, cricket fielding positions.
- *Places:* Tube stations, European capitals, UK rivers, Welsh hills, funny UK
  place names, Roman names of UK cities, motorway service stations,
  Monopoly-board London.
- *Everything else:* dog breeds, birds, cars on sale in the UK, engine parts,
  cocktails, cheeses, fonts, Greek letters, NATO alphabet, chemical symbols.

### Sample puzzles

These set the bar for the batch and may be used in it.

**Sample 1**

| Level | Theme | Tiles |
|---|---|---|
| 🟨 mild | Tube stations | TEMPLE · OVAL · MONUMENT · BANK |
| 🟧 warm | MMO slang | TANK · AGGRO · RAID · WIPE |
| 🟥 hot | Pool and snooker terms | BREAK · KISS · PLANT · RACK |
| 🟪 devious | ___ cake | ANGEL · POUND · CUP · FISH |

Herrings: ANGEL is a Tube station too, and BANK is a pool shot. But only ANGEL
makes a fourth cake, so it has to go there, and that leaves BANK for the Tube.
KISS is a band; PLANT is what you do with the bomb in Counter-Strike.

**Sample 2**

| Level | Theme | Tiles |
|---|---|---|
| 🟨 mild | Dog breeds | BOXER · POINTER · PUG · WHIPPET |
| 🟧 warm | Programming languages | PYTHON · RUST · RUBY · JAVA |
| 🟥 hot | Birds | SWIFT · KITE · ROBIN · WREN |
| 🟪 devious | Original Gladiators | WOLF · COBRA · RHINO · LIGHTNING |

Herrings: SWIFT is a programming language too (five on the board), but the
birds need it. POINTER sounds like programming. PYTHON and COBRA are both
snakes, and ROBIN is a sidekick.

### Writing and reviewing the batch

The builder writes the 90 puzzles to the rules above, with notes. A command
(`make puzzles`) prints the batch as a readable list (theme, tiles and notes
per puzzle) for Merlin to read through. Merlin's review is the final check.
Changes from it go in before launch, while the list can still change freely.

### Storage

Under the existing `gg:v1:` prefix: `sorted:day:<n>` holds the guesses (each a
set of four tiles) and the current tile order; `sorted:stats` holds the
aggregate stats. Outcome, lives and solved groups are worked out from the
guesses, as Five Letters does, so a saved game can't disagree with the
puzzle. Finishing calls `markCompleted` for the site streak.

### Look and feel

The same page frame as Five Letters: top bar, title, help and stats dialogs,
theme toggle. Tiles are cards in each theme's style: wobbly ink in
Sketchbook, glass in Starlight. A selected tile lifts and darkens. A wrong
guess shakes the four tiles. A correct group slides together and becomes a
band in its heat colour with the theme above its tiles. Lives are four
small marks that are crossed out one at a time. Winning plays each theme's
celebration. The heat colours are tuned per theme for contrast, and each band
also shows its level name, so colour is never the only cue.

### Accessibility

Tiles are toggle buttons (`aria-pressed`) with their text as the label.
Solved bands, wrong guesses, "One away…" and lives left are announced
politely. Everything works by keyboard. Contrast meets WCAG AA in both themes.

## Decided by Merlin

- A second game: 4×4 grid, four groups of four; the puzzles get the most care,
  with red herrings across themes.
- Audience: Merlin's friends, UK-based, aged 30–40, into games (online and
  board), tech, big cultural memes, and a bit of sport.
- Approved the outline: name **Sorted**, four lives, "one away", shuffle and
  deselect, heat-scale difficulty, copyable result, first batch of 90
  puzzles, reviewed by Merlin before launch.

## My calls (correctable)

- Slug `sorted`; its own launch date, set when it first goes live.
- Heat colours mild 🟨 / warm 🟧 / hot 🟥 / devious 🟪.
- Repeating a guess costs nothing; losing reveals the remaining groups.
- Fixed starting order per puzzle (seeded shuffle); Shuffle is local and
  saved.
- Mistakes chart in place of the guess distribution.
- The content rules, field weighting and repeat limits above.
- The "More soon" card stays on the homepage.

## Left to the builder

- Animation timings, the exact heat colours per theme, and tile text sizing.
- Module layout within the structure above, and the share/stats details.
- Extending `tools/answers-guard.mjs`, the CI step and `docs/setup.md` to
  cover `puzzles.js` and `SORTED_LAUNCH`.
- Writing the 90 puzzles, checking facts against official sources (searching
  the web where unsure), and the `make puzzles` review list.
- Help dialog copy, and the README and setup doc updates.
