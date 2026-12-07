import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDefaultSeason, getNflWeek, seasonYears } from './season.js';

test('uses the previous season until the ESPN season start', () => {
  const season = { year: 2027, startDate: '2027-02-18T08:00:00Z' };
  assert.equal(getDefaultSeason(season, new Date('2027-02-18T07:59:59Z')), 2026);
  assert.equal(getDefaultSeason(season, new Date('2027-02-18T08:00:00Z')), 2027);
});

test('uses ESPN season years for seasons that span calendar years', () => {
  const season = { year: 2027, startDate: '2026-09-30T07:00:00Z' };
  assert.equal(getDefaultSeason(season, new Date('2026-12-07T12:00:00Z')), 2027);
  assert.equal(getDefaultSeason(season, new Date('2027-01-15T12:00:00Z')), 2027);
  assert.deepEqual(seasonYears(2027, 2024), [2027, 2026, 2025, 2024]);
});

test('rejects invalid ESPN season metadata', () => {
  assert.throws(() => getDefaultSeason({ year: 2026, startDate: 'invalid' }));
  assert.throws(() => getDefaultSeason({ year: '2026', startDate: '2026-01-01' }));
});

test('uses ESPN NFL week and preserves postseason navigation', () => {
  assert.equal(getNflWeek({ season: { year: 2026, type: 2 }, week: { number: 13 } }, 2026), 13);
  assert.equal(getNflWeek({ season: { year: 2026, type: 3 }, week: { number: 1 } }, 2026), 19);
  assert.equal(getNflWeek({ season: { year: 2027, type: 1 }, week: { number: 1 } }, 2026), 23);
  assert.throws(() => getNflWeek({ season: { year: 2025, type: 2 }, week: { number: 1 } }, 2026));
});
