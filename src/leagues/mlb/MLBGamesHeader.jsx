import { formatScoreboardTeam } from "../../utils/scoreboardTeam";
import { useEffect, useState } from "react";
import GameDetailsModal from "../../components/GameDetailsModal";
import StandingsGameStrip from "../../components/StandingsGameStrip";

export default function MLBGamesHeader() {
  const [liveGames, setLiveGames] = useState([]);
  const [gamesLoading, setGamesLoading] = useState(true);
  const [scoresError, setScoresError] = useState(null);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [showGameDetails, setShowGameDetails] = useState(false);

  // Fetch MLB games
  const tryScoreboardAPI = async () => {
    // Format date as YYYYMMDD for ESPN API
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    const formattedDate = `${year}${month}${day}`;

    const endpoint = `https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/scoreboard?dates=${formattedDate}`;

    try {
      const res = await fetch(endpoint);
      if (res.ok) {
        const data = await res.json();
        
        const games = data.events?.map(event => {
          const competition = event.competitions[0];
          const homeTeam = competition?.competitors?.find(team => team.homeAway === 'home');
          const awayTeam = competition?.competitors?.find(team => team.homeAway === 'away');
          
          return {
            id: event.id,
            status: event.status.type.state,
            statusText: event.status.type.shortDetail,
            inning: event.status.inning,
            displayClock: event.status.displayClock,
            homeTeam: formatScoreboardTeam(homeTeam),
            awayTeam: formatScoreboardTeam(awayTeam)
          };
        }) || [];
        setScoresError(null);
        setGamesLoading(false);
        setLiveGames(games);
        return;
      }
      throw new Error(`ESPN returned ${res.status}`);
    } catch (err) {
      console.error('Error fetching MLB games:', err);
      setScoresError(err.message);
    }
    
    setGamesLoading(false);
    setLiveGames([]);
  };

  // Initial fetch when date changes
  useEffect(() => {
    tryScoreboardAPI();
  }, [selectedDate]);

  // Auto-refresh for live games every 30 seconds
  useEffect(() => {
    const hasLiveGames = liveGames.some(game => game.status === 'in');
    
    if (!hasLiveGames) return;

    const interval = setInterval(tryScoreboardAPI, 30000);
    return () => clearInterval(interval);
  }, [liveGames]);

  // Handle game click to show details
  const handleGameClick = (gameId) => {
    setSelectedGameId(gameId);
    setShowGameDetails(true);
  };

  // Format date for display
  const formatDate = (date) => {
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
  };

  // Navigate to previous day
  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setGamesLoading(true);
    setSelectedDate(newDate);
  };

  // Navigate to next day
  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setGamesLoading(true);
    setSelectedDate(newDate);
  };

  // Handle date input change
  const handleDateChange = (e) => {
    if (!e.target.value) return;
    const [year, month, day] = e.target.value.split('-').map(Number);
    setGamesLoading(true);
    setSelectedDate(new Date(year, month - 1, day));
  };

  // Format date for input field (YYYY-MM-DD)
  const formatDateForInput = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return (
    <div className="standings-games-header">
      <div className="standings-games-controls">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous day" onClick={handlePreviousDay} className="px-2 py-2 bg-amber-600 text-white rounded hover:bg-amber-700 font-semibold">&larr;</button>
          <span className="px-4 py-2 bg-white border border-gray-300 rounded-lg font-semibold text-center font-roboto-mono">{formatDate(selectedDate)}</span>
          <button type="button" aria-label="Next day" onClick={handleNextDay} className="px-2 py-2 bg-amber-600 text-white rounded hover:bg-amber-700 font-semibold">&rarr;</button>
        </div>
        <input type="date" aria-label="Select game date" value={formatDateForInput(selectedDate)} onChange={handleDateChange} className="px-4 py-2 bg-white border border-gray-300 rounded-lg font-roboto-mono focus:outline-none focus:ring-2 focus:ring-amber-500" />
      </div>
      <StandingsGameStrip games={liveGames} sport="mlb" loading={gamesLoading} error={scoresError} onSelectGame={handleGameClick} />

      {/* Game Details Modal */}
      {showGameDetails && (
        <GameDetailsModal
          gameId={selectedGameId}
          sport="mlb"
          isOpen={showGameDetails}
          onClose={() => setShowGameDetails(false)}
        />
      )}
    </div>
  );
}
