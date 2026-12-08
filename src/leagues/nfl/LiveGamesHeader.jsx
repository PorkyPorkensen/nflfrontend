import { formatScoreboardTeam } from "../../utils/scoreboardTeam";
import { useEffect, useState } from "react";
import GameDetailsModal from "../../components/GameDetailsModal";
import StandingsGameStrip from "../../components/StandingsGameStrip";
import useNflWeek from "../../hooks/useNflWeek";

export default function LiveGamesHeader() {
  const [liveGames, setLiveGames] = useState([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [scoresError, setScoresError] = useState(null);
  const { season, week, setWeek, weekError } = useNflWeek();
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [showGameDetails, setShowGameDetails] = useState(false);

  // Fetch live games - try alternative endpoints
  const tryScoreboardAPI = async () => {
    if (season === null || week === null) return;
    // Determine if this is a playoff week
    const isPlayoff = week > 18;
    const playoffWeek = isPlayoff ? week - 18 : week;
    const seasonType = isPlayoff ? 3 : 2; // 2 = regular season, 3 = postseason
    
    const endpoints = [
      `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=${season}&week=${playoffWeek}&seasontype=${seasonType}`
    ];

    for (const endpoint of endpoints) {
      try {
        const res = await fetch(endpoint);
        if (res.ok) {
          const data = await res.json();
          // console.log('Successful endpoint:', endpoint);
          // console.log('Data structure:', data);
          
          const games = data.events?.map(event => {
            const competition = event.competitions[0];
            const homeTeam = competition?.competitors?.find(team => team.homeAway === 'home');
            const awayTeam = competition?.competitors?.find(team => team.homeAway === 'away');
            
            // Log the complete event structure for the first game to see what's available
            if (data.events.indexOf(event) === 0) {
              // console.log('Sample game event structure:', event);
              // console.log('Competition details:', competition);
            }
            
            return {
              id: event.id,
              status: event.status.type.state,
              statusText: event.status.type.shortDetail,
              period: event.status.period,
              clock: event.status.displayClock,
              homeTeam: formatScoreboardTeam(homeTeam),
              awayTeam: formatScoreboardTeam(awayTeam)
            };
          }) || [];
          setGamesLoading(false);
          setLiveGames(games);
          setScoresError(null);
          return;
        }
        throw new Error(`ESPN returned ${res.status}`);
      } catch (err) {
        console.error('Error fetching NFL scores:', err);
        setScoresError(err.message);
        setGamesLoading(false);
      }
    }
    setLiveGames([]);
  };

  // Initial fetch when week changes
  useEffect(() => {
    tryScoreboardAPI();
  }, [week, season]);

  // Auto-refresh for live games every 30 seconds
  useEffect(() => {
    const hasLiveGames = liveGames.some(game => game.status === 'in');
    
    if (!hasLiveGames) return; // Don't fetch if no live games

    // Set up interval to refresh live game data
    const interval = setInterval(tryScoreboardAPI, 30000);

    return () => clearInterval(interval); // Cleanup on unmount or when no live games
  }, [liveGames]);

  // Handle game click to show details
  const handleGameClick = (gameId) => {
    setSelectedGameId(gameId);
    setShowGameDetails(true);
  };

  const changeWeek = (nextWeek) => {
    setGamesLoading(true);
    setWeek(nextWeek);
  };

  if (weekError) return <p role="alert">Unable to load NFL season: {weekError}</p>;

  return (
    <div className="standings-games-header">
      <div className="standings-games-controls">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-gray-700">Week:</span>
          <button type="button" aria-label="Previous week" onClick={() => changeWeek(Math.max(1, week - 1))} disabled={week === null || week <= 1} className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600">&larr;</button>
          <span className="px-4 py-2 bg-white border border-gray-300 rounded-lg font-semibold min-w-16 text-center font-roboto-mono">{week}</span>
          <button type="button" aria-label="Next week" onClick={() => changeWeek(Math.min(23, week + 1))} disabled={week === null || week >= 23} className="px-3 py-1 bg-blue-500 text-white rounded disabled:bg-gray-300 disabled:cursor-not-allowed hover:bg-blue-600">&rarr;</button>
          {week > 18 && <span className="px-3 py-2 bg-purple-100 text-purple-800 rounded-lg font-semibold text-sm">{['', 'Wild Card', 'Divisional', 'Conference', 'Pro Bowl', 'Super Bowl'][week - 18]}</span>}
        </div>
      </div>
      <StandingsGameStrip games={liveGames} sport="nfl" loading={gamesLoading} error={scoresError} onSelectGame={handleGameClick} />

      {/* Game Details Modal */}
      <GameDetailsModal
        gameId={selectedGameId}
        isOpen={showGameDetails}
        onClose={() => {
          setShowGameDetails(false);
          setSelectedGameId(null);
        }}
      />
    </div>
  );
}