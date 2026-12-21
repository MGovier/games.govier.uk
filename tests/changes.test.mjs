import { test } from 'node:test';
import assert from 'node:assert/strict';
import { watchForChanges } from '../site/shared/changes.js';

function page() {
  const target = new EventTarget();
  let changes = 0;
  watchForChanges('sorted:day:8', () => changes++, target);
  const send = (type, props) => target.dispatchEvent(Object.assign(new Event(type), props));
  return { send, changes: () => changes };
}

test('a page brought back by the Back button is out of date', () => {
  const p = page();
  p.send('pageshow', { persisted: false });
  assert.equal(p.changes(), 0);
  p.send('pageshow', { persisted: true });
  assert.equal(p.changes(), 1);
});

test('a save of the same puzzle, or clearing storage, in another tab makes the page out of date', () => {
  const p = page();
  p.send('storage', { key: 'gg:v1:sorted:day:7' });
  p.send('storage', { key: 'other' });
  assert.equal(p.changes(), 0);
  p.send('storage', { key: 'gg:v1:sorted:day:8' });
  assert.equal(p.changes(), 1);
  p.send('storage', { key: null });
  assert.equal(p.changes(), 2);
});
