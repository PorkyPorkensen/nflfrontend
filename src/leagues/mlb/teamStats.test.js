import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractAndOrderStats, findTeamStanding } from './teamStats.js';

test('orders MLB stats and uses the requested display fields', () => {
  const result = extractAndOrderStats([
    { name: 'Last Ten Games', summary: '5-5', displayValue: '5-5, 0 PTS' },
    { name: 'streak', value: -2, displayValue: 'L2' },
    { name: 'differential', value: 0.89999999, displayValue: '+0.9' },
    { name: 'avgPointsAgainst', value: 3.7329192, displayValue: '3.7' },
    { name: 'avgPointsFor', value: 4.590062, displayValue: '4.6' },
    { name: 'winPercent', value: 0.57763976, displayValue: '.578' },
    { name: 'losses', value: 68, displayValue: '68 losses' },
    { name: 'wins', value: 93, displayValue: '93 wins' },
    { name: 'points', value: 12.5 }
  ]);
  assert.deepEqual(result.map(stat => stat.name), [
    'wins', 'losses', 'winPercent', 'avgPointsFor', 'avgPointsAgainst',
    'differential', 'streak', 'Last Ten Games'
  ]);
  assert.deepEqual(result.map(stat => stat.displayValue), [
    93, 68, '57.8%', '4.6', '3.7', '+0.9', 'L2', '5-5'
  ]);
});

test('preserves zeroes and marks missing MLB stats as unavailable', () => {
  const result = extractAndOrderStats([
    { name: 'wins', value: 0 },
    { name: 'winPercent', displayValue: '.000' },
    { name: 'avgPointsFor', value: 0 }
  ]);
  assert.deepEqual(result.map(stat => stat.displayValue), [
    0, 'N/A', '0%', 0, 'N/A', 'N/A', 'N/A', 'N/A'
  ]);
});

test('formats MLB win percentages without extra zeroes and rejects invalid text', () => {
  for (const [displayValue, expected] of [
    ['0.750', '75%'], ['0.6522', '65.22%'], ['1.000', '100%'],
    ['', 'N/A'], [' ', 'N/A'], ['--', 'N/A']
  ]) {
    assert.equal(extractAndOrderStats([{ name: 'winPercent', displayValue }])[2].displayValue, expected);
  }
});

const entry = {
  team: { id: '10' },
  stats: [
    { name: 'wins', value: 93, displayValue: '93' },
    { name: 'streak', value: 1, displayValue: 'W1' },
    { name: 'overall', summary: '93-68', displayValue: '93-68' }
  ]
};

test('finds MLB stats directly under league standings', () => {
  const data = {
    children: [
      { standings: { entries: [{ team: { id: '2' } }] } },
      { standings: { entries: [entry] } }
    ]
  };
  assert.deepEqual(findTeamStanding(data, '10'), entry);
});

test('continues supporting standings nested under divisions', () => {
  const data = { children: [{ children: [{ standings: { entries: [entry] } }] }] };
  assert.deepEqual(findTeamStanding(data, '10'), entry);
});

test('returns no match for an absent team or empty standings', () => {
  assert.equal(findTeamStanding({ children: [{ standings: { entries: [entry] } }] }, '99'), undefined);
  assert.equal(findTeamStanding({}), undefined);
});
