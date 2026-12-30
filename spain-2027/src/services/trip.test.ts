import { test } from 'node:test';
import assert from 'node:assert/strict';
import raw from '../data/travel.json' with { type: 'json' };
import type { TravelData } from '../data/types';
import { dayFor, daysUntil, mapLinks, spainDate, visibleActs, pictured } from './trip';
const data = raw as TravelData;

test('days run in order from departure to return with matching weekdays', () => {
  assert.equal(data.days[0].date, '2027-03-25');
  assert.equal(data.days.at(-1)!.date, '2027-04-04');
  data.days.forEach((d, i) => {
    const date = new Date(`${d.date}T00:00:00Z`);
    if (i) assert.equal(date.getTime() - Date.parse(`${data.days[i - 1].date}T00:00:00Z`), 86400000);
    assert.equal(d.weekday, `周${'日一二三四五六'[date.getUTCDay()]}`);
  });
});
test('hotel nights match the days spent in each city', () => {
  for (const c of data.cities) assert.equal(data.days.filter(d => d.city === c.id).length, c.nights, c.id);
  assert.equal(data.cities.reduce((n, c) => n + c.nights, 0), 9);
});
test('each city is one unbroken stay', () => {
  const stays = data.days.map(d => d.city).filter((c, i, all) => c !== all[i - 1]);
  assert.deepEqual(stays, ['air', ...data.cities.map(c => c.id), 'air']);
});
test('every activity points to a real place and every top sight is in the plan', () => {
  const ids = new Set(data.places.map(p => p.id));
  const used = new Set(data.days.flatMap(d => d.acts.flatMap(a => a.place ? [a.place] : [])));
  for (const id of used) assert.ok(ids.has(id), id);
  for (const p of data.places.filter(p => p.tier === 1)) assert.ok(used.has(p.id), `${p.id} is missing from the days`);
});
test('activity and place ids are unique', () => {
  const acts = data.days.flatMap(d => d.acts.map(a => a.id));
  assert.equal(new Set(acts).size, acts.length);
  assert.equal(new Set(data.places.map(p => p.id)).size, data.places.length);
});
test('nothing is planned on a day it is closed', () => {
  const on = (id: string) => data.days.filter(d => d.acts.some(a => a.place === id)).map(d => d.weekday);
  assert.ok(!on('reina-sofia').includes('周二'));
  assert.ok(!on('boqueria').includes('周日'));
  assert.ok(!data.days.find(d => d.date === '2027-03-26')!.acts.some(a => a.place === 'alcazar'));
  assert.ok(!on('catedral').includes('周日'));
  assert.ok(data.days.flatMap(d => d.acts).find(a => a.place === 'catedral')!.time >= '11:00');
  assert.ok(data.days.filter(d => d.acts.some(a => a.id === 'guard')).every(d => ['周三', '周六'].includes(d.weekday)));
});
test('the either-or day shows only the chosen plan', () => {
  const day = data.days.find(d => d.date === '2027-04-03')!;
  assert.ok(visibleActs(day, 'A').some(a => a.place === 'guell') && !visibleActs(day, 'A').some(a => a.place === 'girona'));
  assert.ok(visibleActs(day, 'B').some(a => a.place === 'girona') && !visibleActs(day, 'B').some(a => a.place === 'guell'));
});
test('dates follow the calendar in Spain', () => {
  const now = new Date('2027-03-28T23:30:00Z');
  assert.equal(spainDate(now), '2027-03-29');
  assert.equal(dayFor(data.days, undefined, now).date, '2027-03-29');
  assert.equal(daysUntil('2027-03-25', new Date('2027-03-19T12:00:00Z')), 6);
  assert.equal(dayFor(data.days, undefined, new Date('2026-12-24T00:00:00Z')).date, '2027-03-25');
});
test('map links encode the place name', () => {
  assert.equal(new URL(mapLinks('Park Güell, Barcelona').google).searchParams.get('query'), 'Park Güell, Barcelona');
});
test('each photo appears once in the itinerary', () => {
  for (const option of ['A', 'B'] as const) {
    const shown = data.days.flatMap(d => { const ids = pictured(data.days, d, option); return visibleActs(d, option).filter(a => ids.has(a.id)).map(a => a.place); });
    assert.equal(new Set(shown).size, shown.length);
    const visited = new Set(data.days.flatMap(d => visibleActs(d, option).flatMap(a => a.place ? [a.place] : [])));
    assert.equal(shown.length, visited.size);
  }
});
