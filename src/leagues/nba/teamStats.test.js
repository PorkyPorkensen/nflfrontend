import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractAndOrderStats } from './teamStats.js';

const stat = (name, value, displayValue = String(value)) => ({ name, value, displayValue, displayName: name });

test('formats NBA standings stats in the requested order for a leading team', () => {
  const result = extractAndOrderStats([
    stat('avgPointsAgainst', 111.291664, '111.3'),
    stat('streak', -1, 'L1'),
    stat('gamesAhead', 13),
    stat('losses', 6),
    stat('gamesBehind', 0),
    stat('avgPointsFor', 112.916664, '112.9'),
    stat('wins', 18),
    stat('winPercent', 0.75),
    stat('playoffSeed', 1)
  ]);
  assert.deepEqual(result.map(item => item.name), [
    'wins', 'losses', 'winPercent', 'gamesAhead', 'streak', 'avgPointsFor', 'avgPointsAgainst', 'playoffSeed'
  ]);
  assert.deepEqual(result.map(item => item.displayValue), [18, 6, '75%', 13, 'L1', '112.9', '111.3', 1]);
});

test('shows games behind and formats fractional and zero win percentages', () => {
  const result = extractAndOrderStats([
    stat('gamesBehind', 2.5), stat('gamesAhead', 8), stat('winPercent', 0.7916667), stat('streak', 2, 'W2')
  ]);
  assert.equal(result[2].displayValue, '79.17%');
  assert.equal(result[3].name, 'gamesBehind');
  assert.equal(result[3].displayValue, 2.5);
  assert.equal(result[4].displayValue, 'W2');
  assert.equal(extractAndOrderStats([stat('winPercent', 0)])[2].displayValue, '0%');
});

test('shows unavailable stats without inventing values', () => {
  const result = extractAndOrderStats([stat('gamesBehind', 0), stat('streak', 2, null)]);
  assert.equal(result[2].displayValue, 'N/A');
  assert.equal(result[3].name, 'gamesAhead');
  assert.equal(result[3].displayValue, 'N/A');
  assert.equal(result[4].displayValue, 'N/A');
});
