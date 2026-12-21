import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchForNewDay } from '../site/shared/new-day.js';

// A fake page: a controllable clock, timers you fire by hand, and events.
function fakeEnv(start) {
  let now = new Date(start);
  const timers = [];
  const listeners = {};
  const on = target => (type, fn) => { (listeners[`${target}:${type}`] ??= []).push(fn); };
  const env = {
    now: () => now,
    setTimeout: (fn, ms) => { timers.push({ fn, ms }); },
    window: { addEventListener: on('window') },
    document: { visibilityState: 'visible', addEventListener: on('document') },
  };
  return {
    env,
    timers,
    setNow: t => { now = new Date(t); },
    fire: (key, event = {}) => (listeners[key] ?? []).forEach(fn => fn(event)),
    fireTimer: () => timers.shift().fn(),
  };
}

test('a midnight timer that fires early is set again', () => {
  const page = fakeEnv('2026-12-21T12:00:00Z');
  let changes = 0;
  watchForNewDay('2026-12-21', () => changes++, page.env);
  assert.equal(page.timers.length, 1);

  page.setNow('2026-12-21T23:30:00Z'); // clock says it isn't midnight yet
  page.fireTimer();
  assert.equal(changes, 0);
  assert.equal(page.timers.length, 1, 'a new timer is waiting');

  page.setNow('2026-12-22T00:00:02Z');
  page.fireTimer();
  assert.equal(changes, 1);
});

test('coming back with the Back button checks the day', () => {
  const page = fakeEnv('2026-12-21T20:00:00Z');
  let changes = 0;
  watchForNewDay('2026-12-21', () => changes++, page.env);
  page.setNow('2026-12-22T08:00:00Z');
  page.fire('window:pageshow', { persisted: false });
  assert.equal(changes, 0, 'a fresh load already shows today');
  page.fire('window:pageshow', { persisted: true });
  assert.equal(changes, 1);
});

test('returning to the tab checks the day, same day does nothing', () => {
  const page = fakeEnv('2026-12-21T20:00:00Z');
  let changes = 0;
  watchForNewDay('2026-12-21', () => changes++, page.env);
  page.fire('document:visibilitychange');
  page.fire('window:focus');
  assert.equal(changes, 0);
  page.setNow('2026-12-22T00:10:00Z');
  page.fire('window:focus');
  assert.equal(changes, 1);
});
