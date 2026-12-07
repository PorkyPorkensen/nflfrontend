export function extractAndOrderStats(stats) {
  const fields = [
    ['wins', 'Wins', 'value'],
    ['losses', 'Losses', 'value'],
    ['winPercent', 'Win Percentage', 'displayValue'],
    ['avgPointsFor', 'Average Runs Scored', 'displayValue'],
    ['avgPointsAgainst', 'Average Runs Allowed', 'displayValue'],
    ['differential', 'Average Run Differential', 'displayValue'],
    ['streak', 'Streak', 'displayValue'],
    ['Last Ten Games', 'Last Ten Games', 'summary']
  ];

  return fields.map(([name, label, property]) => {
    const stat = stats.find(stat => stat.name === name);
    let displayValue = stat?.[property] ?? 'N/A';

    if (name === 'winPercent') {
      const percent = typeof stat?.displayValue === 'string' && stat.displayValue.trim() !== ''
        ? Number(stat.displayValue)
        : NaN;
      displayValue = Number.isFinite(percent) ? `${Math.round(percent * 10000) / 100}%` : 'N/A';
    } else if (name === 'avgPointsFor' || name === 'avgPointsAgainst') {
      displayValue = stat?.displayValue ?? stat?.value ?? 'N/A';
    }

    return { name, displayName: stat?.displayName || label, displayValue };
  });
}

export function findTeamStanding(group, teamId) {
  const entry = group.standings?.entries?.find(entry => entry.team?.id === teamId);
  if (entry) return entry;

  for (const child of group.children || []) {
    const match = findTeamStanding(child, teamId);
    if (match) return match;
  }
  return undefined;
}
