import TeamLogo from "./TeamLogo";

export default function StandingsGameStrip({ games, sport, loading, error, onSelectGame }) {
  return (
    <div className="standings-game-strip" role="region" aria-label="Games" tabIndex={0}>
      {loading ? (
        <p className="standings-game-message">Loading games...</p>
      ) : error ? (
        <p className="standings-game-message" role="alert">Unable to load scores: {error}</p>
      ) : games.length === 0 ? (
        <p className="standings-game-message">No games scheduled.</p>
      ) : games.map((game) => {
        const status = game.status === 'in' && game.clock && sport !== 'mlb'
          ? `${sport === 'nhl' ? 'P' : 'Q'}${game.period} ${game.clock}`
          : game.statusText;

        return (
          <button
            type="button"
            className="standings-game-card"
            key={game.id}
            onClick={() => onSelectGame(game.id)}
            aria-label={[`${game.awayTeam.name} ${game.awayTeam.score}, ${game.homeTeam.name} ${game.homeTeam.score}`, status, game.seriesHeadline, game.seriesSummary, 'View game details'].filter(Boolean).join('. ')}
          >
            <span className={`standings-game-status ${game.status === 'in' ? 'is-live' : ''}`} title={status}>{status}</span>
            {[game.awayTeam, game.homeTeam].map((team, index) => (
              <span className="standings-game-team" key={index}>
                <span className="standings-game-name">
                  <TeamLogo src={team.logo} alt="" teamName={team.name} />
                  <span>{team.abbreviation}</span>
                </span>
                <strong>{team.score}</strong>
              </span>
            ))}
            {game.seriesHeadline && <span className="standings-game-series" title={game.seriesHeadline}>{game.seriesHeadline}</span>}
            {game.seriesSummary && <span className="standings-game-series" title={game.seriesSummary}>{game.seriesSummary}</span>}
          </button>
        );
      })}
    </div>
  );
}

