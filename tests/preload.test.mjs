// Each page lists the modules its script imports, and those they import, as
// modulepreload links. Without them the browser finds the files a few at a
// time, waiting for each lot before it asks for the next.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const site = new URL('../site/', import.meta.url);
const read = p => readFileSync(new URL(p, site), 'utf8');
const comments = /\/\*[^]*?\*\/|^\s*\/\/.*$/gm;
// `import … from '…'`, `export … from '…'` and `import '…'`, over several lines or one.
const imports = /^\s*(?:(?:import|export)\s[^'"();=]*?\bfrom|import)\s*['"]([^'"]+)['"]/gm;

/** Every module that `entry` imports, directly or not, in the order they are met. */
function modules(entry) {
  const found = new Set([entry]);
  for (const path of found) {
    for (const [, to] of read(path).replace(comments, '').matchAll(imports)) {
      found.add(new URL(to, `http://site/${path}`).pathname.slice(1));
    }
  }
  found.delete(entry);
  return [...found];
}

const pages = readdirSync(site, { recursive: true }).map(p => p.replaceAll('\\', '/')).filter(p => p.endsWith('index.html'));

test('the pages checked include the homepage, the stats and every game', () => {
  const games = [...read('games.js').matchAll(/path: '\/(.+)'/g)].map(m => `${m[1]}index.html`);
  assert.ok(games.length >= 4);
  assert.deepEqual([...pages].sort(), ['index.html', 'stats/index.html', ...games].sort());
});

for (const page of pages) {
  test(`${page} preloads exactly the modules its script imports`, () => {
    const html = read(page);
    const [, entry] = /<script type="module" src="\/([^"]+)"><\/script>/.exec(html);
    const wanted = modules(entry);
    const listed = [...html.matchAll(/<link rel="modulepreload" href="\/([^"]+)">/g)].map(m => m[1]);
    const lines = wanted.map(p => `  <link rel="modulepreload" href="/${p}">`).join('\n');
    assert.deepEqual([...listed].sort(), [...wanted].sort(), `The modulepreload links in site/${page} should be:\n${lines}\n`);
  });
}
