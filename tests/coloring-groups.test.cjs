const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const ts = require('typescript');

const dir = path.join(__dirname, '../src/coloring');
const read = (file) => fs.readFileSync(path.join(dir, file), 'utf8');

const groups = {};
new Function('exports', ts.transpileModule(read('groups.ts'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText)(groups);

test('every colouring page is in exactly one group of at most 12', () => {
  const pageIds = [...read('tracedPages.ts').matchAll(/^  page\('(\w+)'/gm)].map((m) => m[1]);
  const grouped = groups.PAGE_GROUPS.flatMap((g) => g.pages);
  assert.ok(pageIds.length > 100);
  assert.deepEqual([...grouped].sort(), [...pageIds].sort());
  for (const g of groups.PAGE_GROUPS) assert.ok(g.pages.length <= 12, g.id);
});

test('every traced picture has artwork and a page', () => {
  const art = JSON.parse(read('traced.json'));
  const ids = [...read('tracedPages.ts').matchAll(/^  page\('(\w+)'/gm)].map((m) => m[1]);
  assert.deepEqual(Object.keys(art).sort(), [...ids].sort());
  for (const id of ids) assert.match(art[id].ink, /^M[-\dMLCZ ]+Z$/, id);
});
