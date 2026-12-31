# Writing Squiggle puzzles

A guide for writing the next batch of Squiggle puzzles. The publishing rules
(append-only, the CI guard) are in [setup.md](setup.md#squiggle-puzzles). The
players, tone and "nothing grim" rule are the same as Sorted's: read
[Who it's for](sorted-puzzle-guide.md#who-its-for) first.

The first batch is puzzles #1–#97, played from Monday 14 December 2026 to
Saturday 20 March 2027, the same days as Sorted's. **Merge the next batch
before 20 March 2027**, or the game shows "Back soon".

## How a puzzle works

A grid is six letters across and eight down. Players trace words that fit the
day's theme along lines that can bend at every letter, in any of eight
directions. Every letter belongs to exactly one word, so the last words can be
worked out from what is left. There is no clock, no way to lose and no penalty
for a wrong guess; the page shows how many words have been found, and hints are
there for anyone stuck.

The player sees the **clue** from the start and the **theme** at the end.

## Writing a theme

Add a line to `tools/squiggle/themes.txt` for each day, in order:

```
Back of the net! | Alan Partridge | LYNN, PARTRIDGE, TRAVEL TAVERN, TOBLERONE, …
```

- **The clue is a nudge, not a label.** A catchphrase or a scene is ideal. It
  mustn't contain any of the words. Keep it to 45 characters.
- **The theme says it plainly**, in up to 40 characters.
- **Give about 12 words**, best first, as the generator prefers the ones at the
  front. It picks six to eight that add up to exactly 48 letters, so mix long
  and short: at least three of four to six letters. Only letters count, so
  MR BLOBBY is eight.
- **Four to twelve letters each.** Phrases are fine, and players are shown the
  length of each part. Use the official spelling, accents and punctuation; the
  grid leaves out everything but letters, so avoid names with digits.
- **Every word must plainly fit**, even for someone who only half remembers the
  show. Check any date the theme claims, such as "90s".
- **A word rests for 30 days** after it is used. The generator also leaves out
  words on the same day's Sorted board or in its crossword.
- **Mix the days up**: film, TV, music, games, childhood and the calendar, and
  never two of a kind in a row for long.

## Adding a batch

Puzzle *n* is played on `SQUIGGLE_LAUNCH` (2026-12-14) plus *n* − 1 days, so
#98 is Sunday 21 March 2027.

1. Add the themes to the end of `themes.txt`.
2. Move `SQUIGGLE_LAST` in `site/squiggle/schedule.js` to the last one's day.
3. Run `make squiggle FROM=98`. It takes a few seconds, keeps the puzzles before
   #98 and prints the words it chose for each day. If it can't fill a grid, it
   says which theme needs words of other lengths.
4. Read the list through. To change a day, edit its theme and run it again.
5. Run `make test`.

Never change a puzzle that has been played, or tomorrow's; the generator refuses
to and CI blocks it.

## What the generator promises

`tests/squiggle-puzzles.test.mjs` checks all of this too:

- Every letter is in exactly one word, and every word bends at least twice.
- No two lines cross.
- No word can be traced on any squares but its own, so a player who has spelled
  a word has always found it.
- A short list of rude words can't be traced by accident.

## Dates in the first batch

Christmas Eve to Boxing Day (#11–#13), New Year (#18, #19), Burns Night (#43),
Groundhog Day (#51), Pancake Day (#58), Valentine's Day (#63), St David's Day
(#78), World Book Day (#81), Mother's Day (#84), Pi Day (#91) and St Patrick's
Day (#94).
