export const STANDINGS_URLS = {
  nfl: 'https://site.web.api.espn.com/apis/v2/sports/football/nfl/standings',
  nba: 'https://site.web.api.espn.com/apis/v2/sports/basketball/nba/standings',
  nhl: 'https://site.web.api.espn.com/apis/v2/sports/hockey/nhl/standings',
  mlb: 'https://site.api.espn.com/apis/v2/sports/baseball/mlb/standings',
};

export function getDefaultSeason(season, now = new Date()) {
  const start = Date.parse(season?.startDate);
  if (!Number.isInteger(season?.year) || !Number.isFinite(start)) {
    throw new Error('ESPN did not provide valid season information');
  }
  return now.getTime() < start ? season.year - 1 : season.year;
}

export function seasonYears(currentSeason, firstSeason) {
  return Array.from(
    { length: Math.max(0, currentSeason - firstSeason + 1) },
    (_, index) => currentSeason - index
  );
}

export function getNflWeek(scoreboard, season) {
  const { year, type } = scoreboard.season || {};
  const week = scoreboard.week?.number;
  if (!Number.isInteger(year) || !Number.isInteger(type) || !Number.isInteger(week)) {
    throw new Error('ESPN did not provide a valid NFL week');
  }
  if (year > season) return 23;
  if (year !== season) throw new Error('ESPN returned an outdated NFL scoreboard');
  if (type === 1) return 1;
  if (type === 2 && week >= 1 && week <= 18) return week;
  if (type === 3 && week >= 1 && week <= 5) return 18 + week;
  throw new Error('ESPN returned an unsupported NFL week');
}
