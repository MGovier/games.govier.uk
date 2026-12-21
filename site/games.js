// The games on the homepage. To add one, give it a folder under site/ and an
// entry here. status(store, today) returns { state, label, marks }; `sample`
// is what the card's mini preview shows when today has no marks yet.

import { homeStatus } from './five-letters/state.js';
import { homeStatus as sortedStatus } from './sorted/state.js';
import { homeStatus as oneLineStatus } from './one-line/state.js';
import { homeStatus as crosswordStatus } from './mini-crossword/state.js';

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
    blurb: 'Fill a five-by-five grid',
    path: '/mini-crossword/',
    sample: ['black', '', '', '', 'black'],
    status: crosswordStatus,
  },
];
