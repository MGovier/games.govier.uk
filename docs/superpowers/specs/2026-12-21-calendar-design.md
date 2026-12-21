# Calendar: design

Date: 2026-12-21 · Status: approved in conversation

## Intent

Friends who join late or skip a day should still have something to play,
without losing the point of a daily game. Each game gets a calendar of the
days finished in this browser, and any missed day can be played.

## Goals

- A calendar in each game showing solved, missed-out, in-progress and
  unplayed days, and opening any day up to today.
- Streaks still mean "played on the day".

## Non-goals

- Accounts or syncing: progress stays in this browser.
- Changes to the homepage. It keeps today's cards and the streak.
- Playing future days.
- Keeping statistics stored before this change. Nobody has played yet.

## Approaches

For statistics, the choice was between:

1. **Working them out from the saved games (chosen).** Less code, and they
   can't drift: reopening an old game can't count it twice.
2. **Keeping running totals.** These assume games are finished in date order,
   which the calendar breaks, so each total would need extra rules.

## Schedule

Both games start on Monday 14 December 2026, which is puzzle #1. Sorted's
first batch is 97 puzzles and ends on 20 March 2027.

## Playing a past day

- `/five-letters/?day=2026-12-14` opens that day, and the same for Sorted. A
  missing, malformed, future or pre-launch date opens today's puzzle.
- A past puzzle shows its number and date, and a "Today's puzzle" link.
- It plays exactly as normal. Its results show an "Open calendar" button in
  place of the countdown. Copied results keep the usual numbered format.
- At midnight a past puzzle stays open. Today's page reloads as it does now;
  an unfinished game is kept and can be finished from the calendar.

## Statistics and streaks

- A finished day's record stores the UK date it was finished on.
- A finished game is never overwritten, and a page that is out of date (from the
  Back button or another tab) reloads itself.
- Played, win % and the chart count every finished game, caught up or not.
- A game's streak counts consecutive puzzles won **on their own day**. A loss,
  a missed day or a day caught up later breaks it. Today's puzzle doesn't
  break it until the day is over.
- The homepage streak counts only games finished on their own day.
- The stored totals (`five-letters:stats`, `sorted:stats`) are no longer read
  or written.

## The calendar

A button beside Statistics opens a panel:

```
 ‹       December 2026       ›
  M    T    W    T    F    S    S
  14✓  15✓  16✗  17   18…  19   20
 [21✓] 22   23   24   25   26   27

 ✓ solved  ✗ missed out  … in progress
```

- Weeks start on Monday. It opens on the month of the puzzle being shown and
  moves between December 2026 and the current month.
- Days from 14 December to today are links. Other days are plain text, as is
  any Sorted day past the end of its schedule.
- State is shown by a mark as well as colour, and each link's label gives the
  date and state in words. It works by keyboard, in both themes, and on a
  320px-wide phone.

## Constraints

Everything in the README's "Rules to keep": nothing inline, nothing from other
sites, no build step, no npm in the site.

## Left to the builder

Module boundaries, the calendar icon and exact styling within the existing
themes.
