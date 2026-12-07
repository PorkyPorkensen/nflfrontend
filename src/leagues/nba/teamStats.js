export function extractAndOrderStats(stats) {
  const find = name => stats.find(stat => stat.name === name);
  const gamesBehind = find('gamesBehind');
  const gamesStat = gamesBehind?.value === 0 ? 'gamesAhead' : 'gamesBehind';
  const fields = [
    ['wins', 'Wins'],
    ['losses', 'Losses'],
    ['winPercent', 'Win Percentage'],
    [gamesStat, gamesStat === 'gamesAhead' ? 'Games Ahead' : 'Games Back'],
    ['streak', 'Streak'],
    ['avgPointsFor', 'Points Per Game'],
    ['avgPointsAgainst', 'Opponent Points Per Game'],
    ['playoffSeed', 'Playoff Seed']
  ];

  return fields.map(([name, label]) => {
    const stat = find(name);
    let displayValue = stat?.value ?? 'N/A';

    if (name === 'winPercent') {
      displayValue = Number.isFinite(stat?.value)
        ? `${Math.round(stat.value * 10000) / 100}%`
        : 'N/A';
    } else if (name === 'streak') {
      displayValue = stat?.displayValue ?? 'N/A';
    } else if (name === 'avgPointsFor' || name === 'avgPointsAgainst') {
      displayValue = stat?.displayValue ?? stat?.value ?? 'N/A';
    }

    return { name, displayName: stat?.displayName || label, displayValue };
  });
}
