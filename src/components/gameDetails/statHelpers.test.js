import test from 'node:test';
import assert from 'node:assert/strict';
import { getTeamStatComparisons } from './statHelpers.js';

test('matches each team by statistic name and preserves zero and missing values', () => {
  const teams = [
    { team: { abbreviation: 'AWY' }, statistics: [
      { name: 'firstDowns', displayValue: '8' },
      { name: 'turnovers', value: 0 },
      { name: 'totalYards', displayValue: '130' },
    ] },
    { team: { abbreviation: 'HME' }, statistics: [
      { name: 'totalYards', displayValue: '100' },
      { name: 'firstDowns', displayValue: '5' },
    ] },
  ];

  const comparisons = getTeamStatComparisons(teams, 'nfl', 'in');
  assert.deepEqual(comparisons.map(({ stat }) => stat.name), ['firstDowns', 'turnovers', 'totalYards']);
  assert.deepEqual(comparisons.map(({ values }) => values.map(({ value }) => value)), [
    ['8', '5'], [0, 'N/A'], ['130', '100'],
  ]);
});

test('retains sport-specific filtering and handles games without statistics', () => {
  const teams = [{ team: { abbreviation: 'A' }, statistics: [
    { name: 'assists', displayValue: '4' },
    { name: 'unlisted', displayValue: '10' },
  ] }];
  assert.deepEqual(getTeamStatComparisons(teams, 'nba', 'post').map(({ stat }) => stat.name), ['assists']);
  assert.deepEqual(getTeamStatComparisons([{ team: {} }], 'nhl', 'pre'), []);
});
