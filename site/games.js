// The games on the homepage. To add one, give it a folder under site/ and an
// entry here; status(store, today) returns { state, label, marks }.

import { homeStatus } from './five-letters/state.js';

export const GAMES = [
  {
    id: 'five-letters',
    name: 'Five Letters',
    blurb: 'Guess the word in six tries',
    path: '/five-letters/',
    status: homeStatus,
  },
];
