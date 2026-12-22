# Writing crosswords

A guide for writing the next batch of Mini Crossword puzzles. The publishing
rules (append-only, the CI guard) are in [setup.md](setup.md#crosswords). The
players, tone and "nothing grim" rule are the same as Sorted's: read
[Who it's for](sorted-puzzle-guide.md#who-its-for) first, and draw on its
theme lists.

The first batch is puzzles #1–#97, played from Monday 14 December 2026 to
Saturday 20 March 2027, the same days as Sorted's. **Merge the next batch
before 20 March 2027**, or the game shows "Back soon".

Puzzles #1–#10 are five by five. Early players found them too easy, so from
#11 (Christmas Eve 2026) the grids are six by six and the clues more cryptic.

## How a puzzle works

A grid is six by six, with up to ten black squares, all in the corners. Every
row and column holds one word, so there are always twelve clues, and every
letter is in a word across and a word down, so an answer someone doesn't know
can always be filled in from the others.

```js
  // #44
  {
    grid: ['###GIN', '##MUSE', 'SHELLS', 'OUTLET', 'ALAS##', 'PAL###'],
    across: [
      ['GIN', 'Card game with a tonic?'],
      ...
    ],
    down: [
      ['GULLS', 'Chip thieves by the sea'],
      ...
    ],
  },
```

The answers repeat what the grid says so that a clue can be read, and tested,
next to its answer. Clues are in number order.

## Filling a grid

`make crossword-grids` does the fitting. Give it the puzzle's number and every
word of three to six letters you can think of for the theme:

```sh
make crossword-grids N=98 WORDS="tulip lamb bunny egg chick bud nest april easter"
```

After 20 seconds (`SECONDS=60` for longer) it prints up to five grids, best
first, as entries ready to paste with the clues left to write. It avoids
answers from the 14 days either side, that day's Sorted tiles and nearby Five
Letters answers, prefers words that haven't been used for a while, and never
shares more than three answers with any other crossword. Add
each puzzle to its month's file, and move `CROSSWORD_LAST` on, before filling the
next, so it knows what's taken.

It picks from `tools/crosswords/words.txt` and the Five Letters answers. When it
offers a word you'd rather not clue, move that word to the `[never]` list there
and run it again. You choose the grid; it can't tell a fun one from a dull one.

1. **Start from two or more answers on one theme** (Mario characters, darts,
   herbs) or for the date. More than three rarely fit without hurting the rest
   of the grid. The theme isn't named to players; it gives the day a flavour.
2. **Fill the rest with words everyone knows.** One obscure word in a small
   grid spoils it. Refuse crosswordese (ERNE, ETUI), dull glue (THAT, ONTO),
   American spellings and awkward -ED and -ER forms.
3. **Never cross two answers that both need special knowledge**, such as two
   surnames, unless the shared letter is easy to guess.
4. **No two forms of one word** in a grid: a draft had NERDS crossing NERDY.

## Writing clues

- **One line on a phone or two at most:** 52 characters.
- **Match the answer's form.** A plural clue for a plural, the past tense for a
  past tense, "(abbr.)" or "for short" for an abbreviation. A clue should be
  able to stand in for its answer.
- **Lean cryptic.** At least half the clues in a grid should make the player
  think twice: a double meaning ("Rodent that deserts a sinking ship" is plain,
  "Heady company at primary school" for LICE isn't), a pun, a misleading
  surface or a sound-alike. End a real stretch with a question mark. They're
  not full cryptic clues: no anagrams, and no clue that needs the conventions
  explained.
- **Aim at the players.** MONK is a D&D class, not "Brother"; ORE is what a
  Catan city needs.
- **Mix the kinds:** a plain definition, a fill-in-the-blank, a bit of trivia,
  a double meaning ("Reckless, or itchy") and a joke. Keep three or four gentle
  ones per grid, spread around it, to give everyone a way in.
- **Double meanings are the best clues for short words**, which come back most.
  Never use the same clue twice.
- **Don't date quickly.** "McIlroy with a green jacket" stays true; "current
  champion" doesn't. Say "used to host" or "signed in 2020".
- **Hedge a disputed fact, or drop it:** "probably from the Dutch".
- **Check who you're naming.** A draft clue for NEWS named a presenter
  since disgraced. GOLLY was dropped too, as it is also the name of a racist
  doll.

## Rules the tests check

`tests/crossword-puzzles.test.mjs` runs on every `make test`:

| Rule | Limit |
| --- | --- |
| Grid | 6 × 6 (5 × 5 up to #10), every letter crossed, words of 3 letters or more |
| Answers | Match the grid; never twice in a puzzle or back within 5 days |
| Clues | 3–52 characters, curly quotes, at most one blank (`___`), never repeated |
| Giveaways | No clue contains an answer, or the start of one, from its own puzzle |
| References | "3 Down" in a clue must exist |
| Other games | No answer is on the same day's Sorted board, or a Five Letters answer that day or either side |

They can't check facts. Look up anything that can change (presenters, captains,
shops, records) and anything you only half remember.

## Dates in the first batch

Shortest day (#8), Christmas Eve to Boxing Day (#11–#13), New Year (#18, #19),
Burns Night (#43), Pancake Day (#58), Valentine's Day (#63), St David's Day
(#78), Mother's Day (#84), Pi Day (#91) and St Patrick's Day (#94).

Coming up in the next batch: Easter Sunday (28 March 2027, #105) and April
Fools' Day (#109).

## Adding a batch

Puzzle *n* is played on `CROSSWORD_LAUNCH` (2026-12-14) plus *n* − 1 days, so
#98 is Sunday 21 March 2027.

1. Fill a grid and write its clues, then append it to its month's file in
   `site/mini-crossword/puzzles/`, starting a new file for a new month. Move
   `CROSSWORD_LAST` in `site/mini-crossword/schedule.js` to its day. Never
   change a puzzle that has been played, or tomorrow's; CI blocks it.
2. Run `make test`, then `make crosswords FROM=98 TO=187` to read every puzzle
   through with its date. It also lists the answers used most, so you can rest
   them.
3. Ask someone who hasn't seen the answers to solve a few cold.
