// Notices when an open page is out of date because its puzzle was played
// somewhere else: in another tab, or on a later page before the Back button
// brought this one back as it was left.

import { storageKey } from './storage.js';

/** Call `onChange` when what is saved under `key` may differ from the page. */
export function watchForChanges(key, onChange, target = window) {
  target.addEventListener('pageshow', e => { if (e.persisted) onChange(); });
  target.addEventListener('storage', e => {
    // A null key means everything was cleared.
    if (e.key === null || e.key === storageKey(key)) onChange();
  });
}
