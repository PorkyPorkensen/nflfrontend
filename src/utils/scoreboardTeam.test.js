import test from 'node:test';
import assert from 'node:assert/strict';
import { formatScoreboardTeam } from './scoreboardTeam.js';

test('preserves scoreboard team details including a zero score', () => {
  assert.deepEqual(formatScoreboardTeam({
    team: { displayName: 'Boston Celtics', abbreviation: 'BOS', logo: 'logo.png' },
    score: 0,
  }), { name: 'Boston Celtics', abbreviation: 'BOS', logo: 'logo.png', score: 0 });
});

test('handles unresolved or missing competitors', () => {
  assert.deepEqual(formatScoreboardTeam({ team: { displayName: 'TBD', abbreviation: 'TBD' }, score: '0' }),
    { name: 'TBD', abbreviation: 'TBD', logo: undefined, score: '0' });
  assert.deepEqual(formatScoreboardTeam(undefined),
    { name: 'TBD', abbreviation: 'TBD', logo: undefined, score: '' });
  assert.equal(formatScoreboardTeam({ team: { abbreviation: 'BOS' } }).name, 'BOS');
});
