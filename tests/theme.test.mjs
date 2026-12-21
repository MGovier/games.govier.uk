import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickTheme } from '../site/shared/pick-theme.js';

test('a stored choice wins over the device setting', () => {
  assert.equal(pickTheme('dark', false), 'dark');
  assert.equal(pickTheme('light', true), 'light');
});

test('with no stored choice the device setting decides', () => {
  assert.equal(pickTheme(null, true), 'dark');
  assert.equal(pickTheme(null, false), 'light');
});

test('an unknown stored value is ignored', () => {
  assert.equal(pickTheme('purple', true), 'dark');
});

test('theme-init.js carries the same pickTheme as pick-theme.js', () => {
  const body = src => {
    const m = /function pickTheme\([^)]*\)\s*\{([\s\S]*?)\n\s*\}/.exec(src);
    assert.ok(m, 'pickTheme not found');
    return m[1].replace(/\s+/g, ' ').trim();
  };
  const read = p => readFileSync(new URL(p, import.meta.url), 'utf8');
  assert.equal(body(read('../site/shared/theme-init.js')), body(read('../site/shared/pick-theme.js')));
});
