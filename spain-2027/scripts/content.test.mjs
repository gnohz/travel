import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
const read = path => readFile(new URL(path, import.meta.url), 'utf8');

test('the bundled heading font covers every character used in headings', async () => {
  const chars = new Set(await read('../src/fonts/trip-serif.chars.txt'));
  const data = JSON.parse(await read('../src/data/travel.json'));
  const visa = JSON.parse(await read('../src/data/visa.json'));
  const headings = [visa.checklistTitle, visa.lettersTitle, visa.officialTitle, visa.postsTitle, ...visa.sections.map(s => s.title), data.title, ...data.cities.flatMap(c => [c.name, c.native]), ...data.days.flatMap(d => [d.title, ...d.acts.map(a => a.time)]), ...data.places.map(p => p.name), ...data.prep.map(g => g.when)].join('');
  const missing = [...new Set(headings)].filter(c => !chars.has(c));
  assert.deepEqual(missing, [], 'run scripts/subset-font.sh');
});
test('the public guide holds no private travel documents or personal details', async () => {
  const trip = await read('../src/data/travel.json');
  // The visa guide may name the documents anyone must bring; the trip itself must not say who holds what.
  assert.doesNotMatch(trip, /绿卡|出生日期|护照号|确认号/);
  const text = trip + await read('../src/data/visa.json');
  // Names stay in an untracked local file, one term per line; the check is skipped where it is absent.
  const terms = await read('../../.local/private-terms.txt').catch(() => '');
  for (const term of terms.split('\n').map(t => t.trim()).filter(Boolean)) assert.ok(!new RegExp(`\\b${term}\\b`, 'i').test(text), 'a private term is in the public data');
});
test('the visa guide lists every source once, over https', async () => {
  const visa = JSON.parse(await read('../src/data/visa.json'));
  const posts = visa.posts.flatMap(g => g.items), urls = [...posts, ...visa.official].map(l => l.url);
  assert.equal(posts.length, 17); assert.equal(new Set(urls).size, urls.length);
  for (const p of posts) { assert.match(p.url, /^https:\/\/www\.rednote\.com\/discovery\/item\/[0-9a-f]{24}$/); assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/); }
  assert.equal(new Set(visa.checklist.map(i => i.name)).size, visa.checklist.length);
});
test('every place has a photo with its author, licence and source', async () => {
  const data = JSON.parse(await read('../src/data/travel.json'));
  const photos = JSON.parse(await read('../src/data/photos.json'));
  assert.deepEqual(Object.keys(photos).sort(), data.places.map(p => p.id).sort());
  for (const [id, p] of Object.entries(photos)) {
    assert.ok(p.alt && p.author && /^(CC|Public)/.test(p.license), id);
    assert.match(p.source, /^https:\/\/commons\.wikimedia\.org\//); assert.match(p.licenseUrl, /^https?:\/\/creativecommons\.org\//);
    const file = await readFile(new URL(`../public/images/places/${id}.jpg`, import.meta.url));
    assert.ok(file.length < 450_000, `${id} is too large for the offline copy`);
  }
});
