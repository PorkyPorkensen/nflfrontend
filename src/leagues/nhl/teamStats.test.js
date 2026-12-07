import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractAndOrderStats } from './teamStats.js';

test('orders NHL stats and reads numeric, streak, and record fields correctly', () => {
  const result = extractAndOrderStats([
    { name: 'Last Ten Games', type: 'lasttengames', summary: '8-1-1', displayValue: '8-1-1, 0 PTS' },
    { name: 'streak', value: -2, displayValue: 'L2' },
    { name: 'overtimeLosses', value: 3 },
    { name: 'regLosses', value: 1 },
    { name: 'overall', summary: '22-4-3', displayValue: '22-4-3, 47 PTS' },
    { name: 'points', value: 47 },
    { name: 'regWins', value: 20 },
    { name: 'overtimeWins', value: 2 }
  ]);
  assert.deepEqual(result.map(stat => stat.name), [
    'overall', 'points', 'regWins', 'regLosses', 'overtimeWins', 'overtimeLosses', 'streak', 'Last Ten Games'
  ]);
  assert.deepEqual(result.map(stat => stat.displayValue), ['22-4-3', 47, 20, 1, 2, 3, 'L2', '8-1-1']);
});

test('preserves zero values and marks unavailable fields without using a different representation', () => {
  const result = extractAndOrderStats([
    { name: 'points', value: 0 },
    { name: 'regWins', value: 0 },
    { name: 'overall', displayValue: '0-0-0, 0 PTS' },
    { name: 'streak', value: 0 },
    { name: 'Last Ten Games', displayValue: '0-0-0, 0 PTS' }
  ]);
  assert.deepEqual(result.map(stat => stat.displayValue), ['N/A', 0, 0, 'N/A', 'N/A', 'N/A', 'N/A', 'N/A']);
});
