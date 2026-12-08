export function formatScoreboardTeam(competitor) {
  return {
    name: competitor?.team?.displayName || competitor?.team?.name || competitor?.team?.abbreviation || 'TBD',
    abbreviation: competitor?.team?.abbreviation || 'TBD',
    logo: competitor?.team?.logo,
    score: competitor?.score ?? '',
  };
}
