// Notices when the UK day moves on while a page is open: at midnight, when
// the tab comes back into view or focus, and when the browser restores the
// page from its back/forward cache.

import { ukDate, msUntilNextUkMidnight } from './day.js';

const browser = () => ({
  now: () => new Date(),
  setTimeout: (fn, ms) => setTimeout(fn, ms),
  window,
  document,
});

/** Call `onNewDay` once the UK date is no longer `shownDay`. */
export function watchForNewDay(shownDay, onNewDay, env = browser()) {
  let done = false;
  const check = () => {
    if (done || ukDate(env.now()) === shownDay) return false;
    done = true;
    onNewDay();
    return true;
  };
  // Timers can fire early (for example when the clock is corrected), so set
  // the next one rather than trusting a single timer.
  const arm = () => env.setTimeout(() => { if (!check()) arm(); }, msUntilNextUkMidnight(env.now()) + 1000);
  env.document.addEventListener('visibilitychange', () => {
    if (env.document.visibilityState === 'visible') check();
  });
  env.window.addEventListener('focus', check);
  env.window.addEventListener('pageshow', e => { if (e.persisted) check(); });
  arm();
}
