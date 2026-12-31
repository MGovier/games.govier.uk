// The games on the homepage. To add one, give it a folder under site/ and an
// entry here. status(store, today) returns { state, label, marks }; `sample`
// is what the card's mini preview shows when today has no marks yet. A status
// may also have a `blurb` to show in place of the game's, for a special day. A game
// whose puzzles are in a file for each month also has its `schedule`, so that
// the homepage can load today's; one with a file for each day has `load(today)`.

import { homeStatus } from './five-letters/state.js';
import { homeStatus as sortedStatus } from './sorted/state.js';
import { schedule as sortedSchedule } from './sorted/schedule.js';
import { homeStatus as oneLineStatus } from './one-line/state.js';
import { homeStatus as crosswordStatus } from './mini-crossword/state.js';
import { schedule as crosswordSchedule } from './mini-crossword/schedule.js';
import { homeStatus as squiggleStatus } from './squiggle/state.js';
import { schedule as squiggleSchedule } from './squiggle/schedule.js';
import { homeStatus as tenStoriesStatus } from './ten-stories/state.js';
import { loadQuiz } from './ten-stories/quizzes.js';

export const GAMES = [
  {
    id: 'five-letters',
    name: 'Five Letters',
    blurb: 'Guess the word in six tries',
    path: '/five-letters/',
    sample: ['correct', 'present', 'absent', 'correct', 'correct'],
    status: homeStatus,
  },
  {
    id: 'sorted',
    name: 'Sorted',
    blurb: 'Find the four hidden groups',
    path: '/sorted/',
    sample: ['heat-1', 'heat-2', 'heat-3', 'heat-4'],
    status: sortedStatus,
    schedule: sortedSchedule,
  },
  {
    id: 'one-line',
    name: 'One Line',
    blurb: 'Fill the grid with a single line',
    path: '/one-line/',
    sample: ['track', 'track', 'track', '', ''],
    status: oneLineStatus,
  },
  {
    id: 'mini-crossword',
    name: 'Mini Crossword',
    blurb: 'Fill a six-by-six grid',
    path: '/mini-crossword/',
    sample: ['black', '', '', '', 'black'],
    status: crosswordStatus,
    schedule: crosswordSchedule,
  },
  {
    id: 'squiggle',
    name: 'Squiggle',
    blurb: 'Trace the words that fit the theme',
    path: '/squiggle/',
    sample: ['heat-1', 'heat-1', 'heat-2', 'heat-2', 'heat-2'],
    status: squiggleStatus,
    schedule: squiggleSchedule,
  },
  {
    id: 'ten-stories',
    name: 'Ten Stories',
    blurb: 'Beat the clock on the news',
    path: '/ten-stories/',
    sample: ['correct', 'correct', 'absent', 'correct', 'absent'],
    status: tenStoriesStatus,
    load: loadQuiz,
  },
];
