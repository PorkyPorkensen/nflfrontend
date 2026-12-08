const leagues = {
  nfl: 'football/nfl',
  nba: 'basketball/nba',
  nhl: 'hockey/nhl',
  mlb: 'baseball/mlb',
};
const cutoffBufferMs = 10_000;

export function isBeforePickCutoff(startsAt, now) {
  const start = new Date(startsAt).getTime();
  return Number.isFinite(start) && start - now.getTime() > cutoffBufferMs;
}

export function easternDate(date) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date);
  const value = (type) => parts.find((part) => part.type === type).value;
  return `${value('year')}-${value('month')}-${value('day')}`;
}

export function eligibleGames(events, league, today, now) {
  return events.flatMap((event) => {
    const competition = event.competitions?.[0];
    const startsAt = new Date(competition?.date);
    const competitors = competition?.competitors;
    const status = competition?.status?.type;
    if (!/^[1-9]\d{0,19}$/.test(event.id) || !Number.isFinite(startsAt.getTime()) ||
        !isBeforePickCutoff(startsAt, now) || easternDate(startsAt) !== today ||
        status?.name !== 'STATUS_SCHEDULED' || status?.state !== 'pre' ||
        !Array.isArray(competitors) || competitors.length !== 2 ||
        competitors.some((competitor) => !/^[1-9]\d{0,19}$/.test(competitor?.team?.id || ''))) {
      return [];
    }
    return [{
      league,
      eventId: event.id,
      startsAt: startsAt.toISOString(),
      teams: competitors.map(({ team }) => ({
        id: team.id,
        name: team.displayName || team.name || team.abbreviation || 'Team',
        logo: team.logo,
      })),
    }];
  });
}

export async function fetchEligibleGames(today, signal) {
  const date = today.replaceAll('-', '');
  const results = await Promise.allSettled(Object.entries(leagues).map(async ([league, path]) => {
    const response = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${date}`, { signal });
    if (!response.ok) throw new Error(`${league.toUpperCase()} schedule returned HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.events)) throw new Error(`${league.toUpperCase()} schedule was invalid`);
    return eligibleGames(data.events, league, today, new Date());
  }));
  const games = [];
  const failedLeagues = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') games.push(...result.value);
    else {
      failedLeagues.push(Object.keys(leagues)[index].toUpperCase());
      if (!signal?.aborted) console.error('Unable to load prediction schedule:', result.reason);
    }
  });
  games.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return { games, failedLeagues };
}

export async function predictionRequest(baseUrl, getAccessToken, { method = 'GET', body, cursor, signal } = {}) {
  if (!baseUrl) throw new Error('Predictions API is not configured. Check the local development settings.');
  const url = new URL('/predictions', baseUrl);
  if (cursor) url.searchParams.set('cursor', cursor);
  const token = await getAccessToken();
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal,
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error('Your session was not authorized. Please sign in again.');
    let message = `Predictions request failed (HTTP ${response.status}).`;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const error = await response.json();
      if (typeof error.message === 'string') message = error.message;
    }
    throw new Error(message);
  }
  return response.json();
}

export async function fetchPredictions(baseUrl, getAccessToken, signal) {
  const predictions = [];
  const seen = new Set();
  let settlementIncomplete = false;
  let cursor;
  do {
    const page = await predictionRequest(baseUrl, getAccessToken, { cursor, signal });
    if (!Array.isArray(page.predictions) || (page.nextCursor != null && typeof page.nextCursor !== 'string')) {
      throw new Error('The predictions service returned an invalid response.');
    }
    predictions.push(...page.predictions);
    settlementIncomplete ||= page.settlementIncomplete === true;
    cursor = page.nextCursor;
    if (cursor && seen.has(cursor)) throw new Error('The predictions service returned an invalid pagination cursor.');
    if (cursor) seen.add(cursor);
  } while (cursor);
  return { predictions, settlementIncomplete };
}
