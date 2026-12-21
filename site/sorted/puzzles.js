// Sorted's schedule: puzzle n is PUZZLES[n - 1], counted from SORTED_LAUNCH.
//
// After launch this list is append-only. Never remove, reorder or change a
// puzzle that has been played; CI checks this (tools/answers-guard.mjs).
// Every puzzle is written by hand: see "Content rules" in
// docs/superpowers/specs/2026-12-21-sorted-design.md. `notes` names the red
// herrings and why each can only go where it is; the game doesn't show it.
//
// It imports nothing, so CI can load an old copy of it on its own.

// Puzzle #1. Set in the change that first goes live; never change it.
export const SORTED_LAUNCH = '2026-12-21';

export const FIELDS = ['games', 'tech', 'tv', 'internet', 'music', 'sport', 'places', 'food', 'nature', 'wordplay', 'other'];

export const PUZZLES = [
  // #1
  {
    groups: [
      { level: 1, field: 'places', theme: 'Tube stations', tiles: ['TEMPLE', 'OVAL', 'MONUMENT', 'BANK'] },
      { level: 2, field: 'games', theme: 'MMO slang', tiles: ['TANK', 'AGGRO', 'RAID', 'WIPE'] },
      { level: 3, field: 'sport', theme: 'Pool and snooker terms', tiles: ['BREAK', 'KISS', 'PLANT', 'RACK'] },
      { level: 4, field: 'wordplay', theme: '___ cake', tiles: ['ANGEL', 'POUND', 'CUP', 'FISH'] },
    ],
    notes: 'ANGEL is a Tube station too, but only ANGEL makes a fourth cake, so BANK goes to the Tube. BANK is also a pool shot. KISS is a band; PLANT is what you do with the bomb in Counter-Strike.',
  },
  // #2
  {
    groups: [
      { level: 1, field: 'other', theme: 'Dog breeds', tiles: ['BOXER', 'POINTER', 'PUG', 'WHIPPET'] },
      { level: 2, field: 'tech', theme: 'Programming languages', tiles: ['PYTHON', 'RUST', 'RUBY', 'JAVA'] },
      { level: 3, field: 'nature', theme: 'Birds', tiles: ['SWIFT', 'KITE', 'ROBIN', 'WREN'] },
      { level: 4, field: 'tv', theme: 'Original Gladiators', tiles: ['WOLF', 'COBRA', 'RHINO', 'LIGHTNING'] },
    ],
    notes: 'SWIFT is a programming language too (five on the board), but the birds need it. POINTER sounds like programming. PYTHON and COBRA are both snakes; ROBIN is a sidekick.',
  },
];
