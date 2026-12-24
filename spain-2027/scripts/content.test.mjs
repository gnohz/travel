import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('the bundled heading font covers every character used in headings', async () => {
  const chars = new Set(await read('../src/fonts/trip-serif.chars.txt'));
  const data = JSON.parse(await read('../src/data/travel.json'));
  const headings = [data.title, ...data.cities.flatMap(c => [c.name, c.native]), ...data.days.flatMap(d => [d.title, ...d.acts.map(a => a.time)]), ...data.places.map(p => p.name), ...data.prep.map(g => g.when)].join('');
  const missing = [...new Set(headings)].filter(c => !chars.has(c));
  assert.deepEqual(missing, [], 'run scripts/subset-font.sh');
});
test('the public guide holds no private travel documents or personal details', async () => {
  const text = await read('../src/data/travel.json');
  assert.doesNotMatch(text, /绿卡|出生日期|护照号|确认号/);
  // Names stay in an untracked local file, one term per line; the check is skipped where it is absent.
  const terms = await read('../../.local/private-terms.txt').catch(() => '');
  for (const term of terms.split('\n').map(t => t.trim()).filter(Boolean)) assert.ok(!new RegExp(`\\b${term}\\b`, 'i').test(text), 'a private term is in the public data');
});
