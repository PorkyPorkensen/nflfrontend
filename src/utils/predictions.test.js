import { test } from 'node:test';
import assert from 'node:assert/strict';
import { easternDate, eligibleGames, fetchPredictions, predictionRequest } from './predictions.js';

const game = {
  id: '123',
  competitions: [{
    date: '2026-12-09T00:00:00Z',
    status: { type: { name: 'STATUS_SCHEDULED', state: 'pre' } },
    competitors: [
      { team: { id: '10', displayName: 'Home' } },
      { team: { id: '20', displayName: 'Away' } },
    ],
  }],
};

test('selects only scheduled games today in Eastern time with two known teams before kickoff', () => {
  const now = new Date('2026-12-08T20:00:00Z');
  assert.equal(easternDate(new Date('2026-12-09T00:00:00Z')), '2026-12-08');
  assert.equal(eligibleGames([game], 'nhl', '2026-12-08', now).length, 1);
  assert.equal(eligibleGames([game], 'nhl', '2026-12-08', new Date('2026-12-08T23:59:49.999Z')).length, 1);
  assert.equal(eligibleGames([game], 'nhl', '2026-12-08', new Date('2026-12-08T23:59:50.000Z')).length, 0);
  assert.equal(eligibleGames([game], 'nhl', '2026-12-09', now).length, 0);
  assert.equal(eligibleGames([game], 'nhl', '2026-12-08', new Date(game.competitions[0].date)).length, 0);
  const cancelled = { ...game, competitions: [{ ...game.competitions[0], status: { type: { name: 'STATUS_POSTPONED', state: 'pre' } } }] };
  const unknown = { ...game, competitions: [{ ...game.competitions[0], competitors: [null, { team: { id: '10' } }] }] };
  assert.deepEqual(eligibleGames([cancelled, unknown], 'nhl', '2026-12-08', now), []);
});

test('uses the access token and loads every predictions page', async () => {
  const originalFetch = globalThis.fetch;
  const requests = [];
  globalThis.fetch = async (url, options) => {
    requests.push({ url: String(url), options });
    const body = requests.length === 1
      ? { predictions: [{ eventId: '1' }], nextCursor: 'PREDICTION#nhl#1', settlementIncomplete: true }
      : { predictions: [{ eventId: '2' }], nextCursor: null };
    return new Response(JSON.stringify(body), { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const result = await fetchPredictions('https://example.test', async () => 'access-token');
    assert.deepEqual(result.predictions.map((pick) => pick.eventId), ['1', '2']);
    assert.equal(result.settlementIncomplete, true);
    assert.equal(requests[0].options.headers.Authorization, 'Bearer access-token');
    assert.equal(new URL(requests[1].url).searchParams.get('cursor'), 'PREDICTION#nhl#1');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('surfaces rejected picks and does not hide an authorization failure', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ message: 'Game has started.' }), {
    status: 409, headers: { 'Content-Type': 'application/json' },
  });
  try {
    await assert.rejects(predictionRequest('https://example.test', async () => 'token', {
      method: 'PUT', body: { league: 'nhl', eventId: '123', teamId: '10' },
    }), /Game has started/);
    globalThis.fetch = async () => new Response('', { status: 401 });
    await assert.rejects(predictionRequest('https://example.test', async () => 'token'), /not authorized/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
