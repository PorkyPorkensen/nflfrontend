export function extractAndOrderStats(stats) {
  const fields = [
    ['overall', 'Overall Record', 'summary'],
    ['points', 'Points', 'value'],
    ['regWins', 'Regulation Wins', 'value'],
    ['regLosses', 'Regulation Losses', 'value'],
    ['overtimeWins', 'Overtime Wins', 'value'],
    ['overtimeLosses', 'Overtime Losses', 'value'],
    ['streak', 'Streak', 'displayValue'],
    ['Last Ten Games', 'Last Ten Games', 'summary']
  ];

  return fields.map(([name, label, property]) => {
    const stat = stats.find(item => item.name === name);
    return {
      name,
      displayName: stat?.displayName || label,
      displayValue: stat?.[property] ?? 'N/A'
    };
  });
}
