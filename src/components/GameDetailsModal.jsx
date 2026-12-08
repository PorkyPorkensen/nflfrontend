import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import PlayerDetailsModal from "./PlayerDetailsModal";
import TeamLogo from "./TeamLogo";
import {
  getDisplayColumnConfig,
  getTeamStatComparisons,
  getMergedPlayerStatsForGroup,
  getStatHeaderTooltip,
  getStatLabel,
  sortPlayersForSport
} from "./gameDetails/statHelpers";

export default function GameDetailsModal({ gameId, onClose, isOpen, sport = 'nfl' }) {
  const navigate = useNavigate();
  const [gameDetails, setGameDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [showPlayerModal, setShowPlayerModal] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Helper to safely get sport in lowercase (handles null)
  const getSportLower = () => (sport || 'nfl').toLowerCase();

  // Get sport-specific colors
  const getSportColors = () => {
    switch(getSportLower()) {
      case 'nba':
        return {
          primary: 'orange',
          bg: 'orange',
          border: 'orange',
          text: 'orange'
        };
      case 'nhl':
        return {
          primary: 'gray',
          bg: 'gray',
          border: 'gray',
          text: 'gray'
        };
      case 'mlb':
        return {
          primary: 'amber',
          bg: 'amber',
          border: 'amber',
          text: 'amber'
        };
      case 'nfl':
      default:
        return {
          primary: 'blue',
          bg: 'blue',
          border: 'blue',
          text: 'blue'
        };
    }
  };

  const colors = getSportColors();

  useEffect(() => {
    if (isOpen && gameId) {
      setIsInitialLoad(true);
      fetchGameDetails();
    }
  }, [isOpen, gameId, sport]);

  // Auto-refresh game details every 15 seconds while modal is open, but only for live games
  useEffect(() => {
    if (!isOpen || !gameId || !gameDetails) return;

    // Only set up auto-refresh if game is in progress
    const gameStatus = gameDetails?.header?.competitions?.[0]?.status?.type?.state;
    if (gameStatus !== 'in') {
      return; // Don't auto-refresh for finished or scheduled games
    }

    const interval = setInterval(fetchGameDetails, 15000);
    return () => clearInterval(interval);
  }, [isOpen, gameId, sport, gameDetails]);

  const fetchGameDetails = async () => {
    // Only show loading on initial load, not on auto-refresh
    if (isInitialLoad) {
      setLoading(true);
    }
    setError(null);
    
    try {
      // Support NFL, NBA, NHL, and MLB
      const sportLower = getSportLower();
      const sportPath = sportLower === 'nba' 
        ? 'basketball/nba'
        : sportLower === 'nhl'
        ? 'hockey/nhl'
        : sportLower === 'mlb'
        ? 'baseball/mlb'
        : 'football/nfl';
      
      const response = await fetch(
        `https://site.api.espn.com/apis/site/v2/sports/${sportPath}/summary?event=${gameId}`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch game details');
      }
      
      const data = await response.json();
      setGameDetails(data);
      setError(null); // Clear error on successful fetch
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    } catch (err) {
      setError(err.message);
      // console.error('Error fetching game details:', err);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  };

  // Handle click outside to close
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto relative">
        {loading && (
          <div className="p-8 text-center">
            <div 
              className="animate-spin rounded-full h-12 w-12 border-b-2 mx-auto"
              style={{ borderBottomColor: colors.bg === 'orange' ? '#f97316' : colors.bg === 'amber' ? '#b45309' : '#3b82f6' }}
            ></div>
            <p className="mt-4 text-gray-600 font-roboto-condensed">Loading game details...</p>
          </div>
        )}

        {error && (
          <div className="p-8 text-center">
            <p className="text-red-600 mb-4 font-roboto-condensed">Failed to load game details</p>
            <p className="text-gray-600 font-roboto-condensed">{error}</p>
            <button
              onClick={fetchGameDetails}
              style={{ backgroundColor: colors.bg === 'orange' ? '#f97316' : colors.bg === 'amber' ? '#b45309' : '#3b82f6' }}
              className="mt-4 px-4 py-2 text-white rounded hover:opacity-80 transition-opacity"
            >
              Try Again
            </button>
          </div>
        )}

        {gameDetails && !loading && !error && (
          <GameDetailsContent gameDetails={gameDetails} onClose={onClose} sport={sport} colors={colors} navigate={navigate} onPlayerClick={(player, teamId, stats) => {
            setSelectedPlayer(player);
            setSelectedTeamId(teamId);
            // Format stats for display
            const gameStats = (stats || []).map((value, idx) => ({
              value: value || '0',
              label: (gameDetails?.boxscore?.players?.[player.playerGroupIdx]?.statistics?.[0]?.labels?.[idx]) || `Stat ${idx + 1}`
            }));
            setSelectedPlayer({ ...player, gameStats });
            setShowPlayerModal(true);
          }} onTeamClick={(team) => {
            if (getSportLower() === 'nfl') {
              navigate(`/nfl/team/${team.id}`, { state: { teamData: team } });
            } else if (getSportLower() === 'nba') {
              navigate(`/nba/team/${team.id}`, { state: { teamData: team } });
            } else if (getSportLower() === 'mlb') {
              navigate(`/mlb/team/${team.id}`, { state: { teamData: team } });
            } else {
              navigate(`/nhl/team/${team.id}`, { state: { teamData: team } });
            }
          }} />
        )}
        
        {/* Player Details Modal */}
        <PlayerDetailsModal
          isOpen={showPlayerModal}
          onClose={() => {
            setShowPlayerModal(false);
            setSelectedPlayer(null);
            setSelectedTeamId(null);
          }}
          player={selectedPlayer}
          sport={sport}
          teamId={selectedTeamId}
          gameStats={selectedPlayer?.gameStats}
        />
        
        {/* Fallback content if detailed API fails but we still want to show something */}
        {!gameDetails && !loading && error && (
          <div className="p-8 text-center">
            <h2 className="text-xl font-bold mb-4 font-oswald">Game Details</h2>
            <p className="text-gray-600 mb-4 font-roboto-condensed">Unable to load detailed statistics at this time.</p>
            <p className="text-sm text-gray-500 font-roboto-condensed">Game ID: {gameId}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function GameDetailsContent({ gameDetails, onClose, sport = 'nfl', colors = { bg: 'blue', text: 'blue' }, navigate, onPlayerClick = () => {}, onTeamClick = () => {} }) {
  // Log the full structure to understand the data better
  // console.log('Full gameDetails structure:', gameDetails);
  
  const getSportLower = () => (sport || 'nfl').toLowerCase();
  const { header, boxscore, gameInfo, drives, leaders, winprobability, pickcenter, broadcasts, news } = gameDetails;

  
  // Enhanced team click handler for NFL that just passes the team ID
  const handleNFLTeamClick = (basicTeam) => {
    if (!basicTeam?.id) return;
    navigate(`/nfl/team/${basicTeam.id}`);
  };
  
  // ESPN Site API Data Structure Reference:
  // - winprobability: Array of {timeIndex, away: {winPercentage}, home: {winPercentage}} or {awayTeamWinPercentage, homeTeamWinPercentage}
  // - pickcenter: Array of {provider: {name}, spread, overUnder, homeTeamOdds, awayTeamOdds}
  // - header: {competitions: [{competitors: [{homeAway, team: {id, displayName, abbreviation, logo}}, ...], status: {type: {state}}}]}
  
  const competition = header?.competitions?.[0];
  const homeTeam = competition?.competitors?.find(team => team.homeAway === 'home');
  const awayTeam = competition?.competitors?.find(team => team.homeAway === 'away');
  const canOpenTeam = (team) => Boolean(team?.id) && team?.abbreviation?.toUpperCase() !== 'TBD' && team?.displayName?.toUpperCase() !== 'TBD';
  const seriesList = Array.isArray(competition?.series)
    ? competition.series
    : (competition?.series ? [competition.series] : []);
  const playoffSeries = seriesList.find(series => series?.type === 'playoff' && !series?.completed)
    || seriesList.find(series => series?.type === 'playoff')
    || null;
  const playoffSeriesHeadline = playoffSeries?.description || '';
  const playoffSeriesSummary = playoffSeries?.summary || '';

  useEffect(() => {
    if (!Array.isArray(boxscore?.teams) || boxscore.teams.length === 0) return;

    const availableTeamStats = boxscore.teams.map((team) => ({
      team: team?.team?.displayName || team?.team?.abbreviation || 'Unknown Team',
      stats: Array.isArray(team?.statistics)
        ? team.statistics.map((stat) => stat?.abbreviation || stat?.name || 'Unknown Stat')
        : []
    }));

    console.log('Available team stats:', availableTeamStats);
  }, [boxscore?.teams]);

  // ESPN does not always return the same betting shape across games/seasons.
  const pickcenterLines = Array.isArray(pickcenter)
    ? pickcenter
    : (pickcenter ? [pickcenter] : []);
  const competitionOddsLines = Array.isArray(competition?.odds)
    ? competition.odds.map((odds) => ({
        provider: {
          name: odds?.provider?.name || odds?.provider?.displayName || 'Sportsbook'
        },
        spread: odds?.spread,
        overUnder: odds?.overUnder,
        homeTeamOdds: {
          moneyLine: odds?.homeTeamOdds?.moneyLine
        },
        awayTeamOdds: {
          moneyLine: odds?.awayTeamOdds?.moneyLine
        }
      }))
    : [];
  const bettingLines = pickcenterLines.length > 0 ? pickcenterLines : competitionOddsLines;
  const teamStatComparisons = getTeamStatComparisons(boxscore?.teams, sport, competition?.status?.type?.state);


  // Helper function to format team data for NBATeamModal
  const formatTeamForModal = (teamData) => {
    if (!teamData) return null;
    
    // Build the full team name from location and name
    const teamName = teamData.displayName || `${teamData.location} ${teamData.name}` || 'Team';
    
    // Get record using the same logic as getTeamRecord
    let record = '';
    
    // Handle record.items array structure (from team details API)
    if (teamData.record?.items) {
      if (Array.isArray(teamData.record.items)) {
        const totalRecord = teamData.record.items.find(rec => rec.type === 'total') || teamData.record.items[0];
        if (totalRecord?.summary) {
          record = totalRecord.summary;
        }
      }
    } else if (Array.isArray(teamData.record)) {
      // Handle record as a direct array (from game summary API)
      const totalRecord = teamData.record.find(rec => rec.type === 'total') || teamData.record[0];
      if (totalRecord?.summary) {
        record = totalRecord.summary;
      }
    } else if (teamData.record?.summary) {
      record = teamData.record.summary;
    } else if (typeof teamData.record === 'string') {
      record = teamData.record;
    } else if (teamData.statistics) {
      const wins = teamData.statistics.find(s => s.name === 'wins')?.displayValue || '0';
      const losses = teamData.statistics.find(s => s.name === 'losses')?.displayValue || '0';
      record = `${wins}-${losses}`;
    }
    
    return {
      ...teamData,
      name: teamName,
      logo: teamData.logo || teamData.logos?.[0]?.href,
      abbreviation: teamData.abbreviation || '',
      record: record
    };
  };

  // Helper function to extract team record
  const getTeamRecord = (teamCompetitor) => {
    if (!teamCompetitor) return '';
    
    // Handle record.items array structure (from team details API)
    if (teamCompetitor.record?.items) {
      if (Array.isArray(teamCompetitor.record.items)) {
        const totalRecord = teamCompetitor.record.items.find(rec => rec.type === 'total') || teamCompetitor.record.items[0];
        if (totalRecord?.summary) {
          return totalRecord.summary;
        }
      }
    }
    
    // Handle record as a direct array (from game summary API)
    if (Array.isArray(teamCompetitor.record)) {
      // Find the total record or just use the first one
      const totalRecord = teamCompetitor.record.find(rec => rec.type === 'total') || teamCompetitor.record[0];
      if (totalRecord?.summary) {
        return totalRecord.summary;
      }
    }
    
    // Fallback: Check for record.summary directly
    if (teamCompetitor?.record?.summary) {
      return teamCompetitor.record.summary;
    }
    
    // Fallback: Check if record is a string
    if (typeof teamCompetitor.record === 'string') {
      return teamCompetitor.record;
    }
    
    return '';
  };

  
  // console.log('Parsed teams:', { homeTeam, awayTeam });
  // console.log('Home team logo paths:', {
  //   logo: homeTeam?.team?.logo,
  //   logos: homeTeam?.team?.logos,
  //   logoHref: homeTeam?.team?.logos?.[0]?.href
  // });
  // console.log('Away team logo paths:', {
  //   logo: awayTeam?.team?.logo, 
  //   logos: awayTeam?.team?.logos,
  //   logoHref: awayTeam?.team?.logos?.[0]?.href
  // });
  // console.log('Game status:', header?.competitions?.[0]?.status?.type?.state);
  // console.log('Officials structure:', gameInfo?.officials?.[0]);
  // console.log('Weather structure:', gameInfo?.weather);
  // console.log('Header structure for date/time:', {
  //   date: header?.competitions?.[0]?.date,
  //   season: header?.season,
  //   week: header?.week
  // });
  
  return (
    <div className="px-4 pb-6 p-6 mt-4">
      {/* Game Header */}
      <div className="mb-12 mt-2 pr-2 md:pr-8">
        <div className="flex flex-col md:flex-row items-center justify-center mb-4 space-y-4 md:space-y-0">
          {/* Away Team */}
          <div className={`flex items-center mr-0 md:mr-8 w-full md:w-auto ${canOpenTeam(awayTeam?.team) ? 'cursor-pointer hover:opacity-75 transition-opacity' : ''}`} onClick={() => canOpenTeam(awayTeam?.team) && (getSportLower() === 'nfl' ? handleNFLTeamClick(awayTeam.team) : onTeamClick(awayTeam.team || formatTeamForModal(awayTeam.team)))}>
            <TeamLogo
              src={awayTeam?.team?.logo || awayTeam?.team?.logos?.[0]?.href}
              teamName={awayTeam?.team?.abbreviation}
              alt={awayTeam?.team?.displayName || 'Away Team'}
              className="w-10 h-10 md:w-12 md:h-12 mr-3"
            />
            <div className="flex-1 md:flex-none">
              <h2 className="text-lg md:text-xl font-bold font-oswald">{awayTeam?.team?.location || awayTeam?.team?.displayName || 'Away Team'}</h2>
              <p className="text-gray-600 font-roboto-condensed text-lg">{awayTeam?.team?.name || awayTeam?.team?.shortDisplayName || ''}</p>
              {getTeamRecord(awayTeam) && (
                <p className="text-gray-500 font-roboto-condensed text-sm mt-1">{getTeamRecord(awayTeam)}</p>
              )}
            </div>
            <div className="game-header-score ml-auto md:ml-4 text-2xl md:text-3xl font-bold font-roboto-mono">
              {awayTeam?.score || '0'}
            </div>
          </div>

          {/* VS */}
          <div className="mx-2 md:mx-4 text-gray-400 font-bold text-sm md:text-base">VS</div>

          {/* Home Team */}
          <div className={`flex items-center ml-0 md:ml-8 w-full md:w-auto ${canOpenTeam(homeTeam?.team) ? 'cursor-pointer hover:opacity-75 transition-opacity' : ''}`} onClick={() => canOpenTeam(homeTeam?.team) && (getSportLower() === 'nfl' ? handleNFLTeamClick(homeTeam.team) : onTeamClick(homeTeam.team || formatTeamForModal(homeTeam.team)))}>
            <TeamLogo
              src={homeTeam?.team?.logo || homeTeam?.team?.logos?.[0]?.href}
              teamName={homeTeam?.team?.abbreviation}
              alt={homeTeam?.team?.displayName || 'Home Team'}
              className="w-10 h-10 md:w-12 md:h-12 mr-3"
            />
            <div className="flex-1 md:flex-none">
              <h2 className="text-lg md:text-xl font-bold font-oswald">{homeTeam?.team?.location || homeTeam?.team?.displayName || 'Home Team'}</h2>
              <p className="text-gray-600 font-roboto-condensed text-lg">{homeTeam?.team?.name || homeTeam?.team?.shortDisplayName || ''}</p>
              {getTeamRecord(homeTeam) && (
                <p className="text-gray-500 font-roboto-condensed text-sm mt-1">{getTeamRecord(homeTeam)}</p>
              )}
            </div>
            <div className="game-header-score ml-auto md:ml-4 text-2xl md:text-3xl font-bold font-roboto-mono">
              {homeTeam?.score || '0'}
            </div>
          </div>
        </div>

        {/* Game Status */}
        <div className="text-center">
          {header?.competitions?.[0]?.date ? (
            <>
              {playoffSeriesSummary && (
                <p className="text-sm md:text-base font-roboto-condensed text-gray-700 mb-1 font-semibold">
                  {playoffSeriesSummary}
                </p>
              )}
              <p className="text-base md:text-lg font-medium font-roboto-condensed">
                {new Date(header.competitions[0].date).toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric'
                })}
              </p>
              <p className="text-sm md:text-base font-roboto-condensed text-gray-600 mt-1">
                {new Date(header.competitions[0].date).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  timeZoneName: 'short'
                })}
              </p>
              {header?.competitions?.[0]?.status?.type?.state !== 'pre' && (
                <p className="text-xs md:text-sm font-roboto-condensed text-gray-500 mt-1">
                  {String(header?.competitions?.[0]?.status?.type?.detail || 'Game Status')}
                </p>
              )}
            </>
          ) : (
            <p className="text-base md:text-lg font-medium font-roboto-condensed">{String(header?.competitions?.[0]?.status?.type?.detail || 'Game Status')}</p>
          )}
        </div>

        {/* Close Button */}
        <div className="text-center mt-4 mb-6">
          <button
            onClick={onClose}
            style={{ backgroundColor: colors.bg === 'orange' ? '#ea580c' : colors.bg === 'amber' ? '#92400e' : '#2563eb' }}
            className="px-6 py-2 text-white rounded-md hover:opacity-90 transition-opacity font-medium"
            aria-label="Close modal"
          >
            Close
          </button>
        </div>
      </div>

      {(getSportLower() !== 'mlb' || (getSportLower() === 'mlb' && header?.competitions?.[0]?.status?.type?.state === 'pre')) && boxscore?.teams && Array.isArray(boxscore.teams) && boxscore.teams.length > 0 && (
        <section className="game-detail-panel game-team-stats">
            {getSportLower() === 'mlb' && header?.competitions?.[0]?.status?.type?.state === 'pre' ? (
              <>
                <h3 className="game-detail-heading">Game Projection</h3>
                <div className="game-projection-grid">
                  {gameDetails?.predictor ? (
                    <>
                      <div className="game-projection-card">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <TeamLogo
                            src={awayTeam?.team?.logo}
                            teamName={awayTeam?.team?.abbreviation}
                            alt={awayTeam?.team?.name || 'Away'}
                            className="w-6 h-6"
                          />
                          <span className="font-medium text-sm">{awayTeam?.team?.abbreviation || 'Away'}</span>
                        </div>
                        <div className="game-projection-value">
                          {gameDetails.predictor.awayTeam?.gameProjection != null
                            ? `${gameDetails.predictor.awayTeam.gameProjection}%`
                            : 'N/A'
                          }
                        </div>
                        <p className="game-detail-caption">Win probability</p>
                      </div>

                      <div className="game-projection-card">
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <TeamLogo
                            src={homeTeam?.team?.logo}
                            teamName={homeTeam?.team?.abbreviation}
                            alt={homeTeam?.team?.name || 'Home'}
                            className="w-6 h-6"
                          />
                          <span className="font-medium text-sm">{homeTeam?.team?.abbreviation || 'Home'}</span>
                        </div>
                        <div className="game-projection-value">
                          {gameDetails.predictor.homeTeam?.gameProjection != null
                            ? `${gameDetails.predictor.homeTeam.gameProjection}%`
                            : 'N/A'
                          }
                        </div>
                        <p className="game-detail-caption">Win probability</p>
                      </div>
                    </>
                  ) : (
                    <p className="game-detail-empty">No projection data available.</p>
                  )}
                </div>
              </>
            ) : (
              <details open>
                <summary className="game-section-toggle">
                  <h3 className="game-detail-heading">Team Stats</h3>
                  <svg className="game-section-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <div className="game-stats-teams">
                  {boxscore.teams.map((team, idx) => (
                    <span key={team?.team?.id || idx}>
                      <TeamLogo
                        src={team?.team?.logo}
                        teamName={team?.team?.abbreviation}
                        alt=""
                      />
                      {team?.team?.abbreviation || 'Team'}
                    </span>
                  ))}
                </div>
                {teamStatComparisons.length === 0 ? (
                  <p className="game-detail-empty">No team statistics available.</p>
                ) : (
                  <ul className="game-stat-grid">
                      {teamStatComparisons.map(({ stat, values }, idx) => (
                        <li className="game-stat-card" key={idx}>
                          <span className="game-stat-label" title={getStatHeaderTooltip(stat, sport)}>
                            {(getSportLower() === 'nba' || getSportLower() === 'nfl')
                              ? getStatLabel(stat?.name || stat?.abbreviation || `Stat ${idx + 1}`, sport)
                              : (stat?.abbreviation || stat?.name || `Stat ${idx + 1}`)}
                          </span>
                          <div className="game-stat-values">
                            {values.map(({ team, value }, teamIdx) => (
                              <span key={team?.id || teamIdx}>
                                <span className="game-stat-team-name">{team?.abbreviation || 'Team'}</span>
                                <strong>{value}</strong>
                              </span>
                            ))}
                          </div>
                        </li>
                      ))}
                  </ul>
                )}
              </details>
            )}
        </section>
      )}

      {/* Player Box Score */}
      {boxscore?.players && Array.isArray(boxscore.players) && boxscore.players.some((pg) =>
        Array.isArray(pg?.statistics) && pg.statistics.some((statGroup) => Array.isArray(statGroup?.athletes) && statGroup.athletes.length > 0)
      ) && (
        <details open className="game-box-score mt-6 bg-gray-50 rounded-lg p-4 border border-gray-300">
          <summary className="game-section-toggle">
            <h3 className="game-detail-heading">Player Box Score</h3>
            <svg className="game-section-chevron" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          <div className="overflow-x-auto">
            {boxscore.players.map((playerGroup, groupIdx) => {
              const mergedGroup = getMergedPlayerStatsForGroup(playerGroup);
              const players = mergedGroup.players;
              const sortedPlayers = sortPlayersForSport(players, mergedGroup.labels, sport);
              const displayColumns = getDisplayColumnConfig(mergedGroup.labels, sport);
              
              if (players.length === 0 || displayColumns.length === 0) return null;
              
              return (
                <div key={groupIdx} className="mb-6">
                  <h4 className="text-sm font-semibold mb-2 text-gray-700">{String(playerGroup?.team?.displayName || 'Team')}</h4>
                  <table className="w-full text-xs md:text-sm">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 pr-4">Player</th>
                        {displayColumns.map((column, idx) => (
                          <th key={idx} className="text-center px-2 py-2 whitespace-nowrap text-xs">
                            {column.heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sortedPlayers.map((playerEntry, playerIdx) => (
                        <tr 
                          key={playerIdx} 
                          className="border-b hover:bg-gray-100 cursor-pointer transition-colors"
                          onClick={() => {
                            // Get the team info for fetching roster data
                            const teamId = playerGroup?.team?.id || '';
                            onPlayerClick(
                              {
                                id: playerEntry?.athlete?.id,
                                athlete: playerEntry?.athlete,
                                playerGroupIdx: groupIdx
                              },
                              teamId,
                              playerEntry?.stats
                            );
                          }}
                        >
                          <td className="py-2 pr-4">
                            <p className="font-medium">
                              {String(playerEntry?.athlete?.displayName || 'Unknown')}
                              {playerEntry?.athlete?.position?.abbreviation && (
                                <span className="text-xs text-gray-500 ml-2">({String(playerEntry.athlete.position.abbreviation)})</span>
                              )}
                            </p>
                          </td>
                          {displayColumns.map((column, statIdx) => (
                            <td key={statIdx} className="text-center px-2 py-2 text-xs">
                              {playerEntry?.stats?.[column.index] || '0'}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>
        </details>
      )}

            {/* Win Probability - Only show for live games */}
        {winprobability && Array.isArray(winprobability) && winprobability.length > 0 && 
         header?.competitions?.[0]?.status?.type?.state === 'in' && (
          <div className="flex justify-center mb-4">
            <div className="bg-gray-50 rounded-lg p-4 w-full border border-gray-300" style={{maxWidth: '400px'}}>
              <h3 className="text-lg font-semibold mb-4 text-center">Win Probability</h3>
              <div className="flex flex-col gap-4">
                {/* Get the last win probability entry (current game state) */}
                {(() => {
                  const lastProb = winprobability[winprobability.length - 1];
                  // Win Probability: homeWinPercentage and awayWinPercentage are 0-1 scale (multiply by 100 for percentage)
                  let awayPct = 'N/A';
                  let homePct = 'N/A';
                  
                  if (lastProb?.homeWinPercentage !== undefined) {
                    homePct = Math.round(lastProb.homeWinPercentage * 100);
                    // If away percentage missing, calculate as inverse of home
                    if (lastProb?.awayWinPercentage !== undefined) {
                      awayPct = Math.round(lastProb.awayWinPercentage * 100);
                    } else {
                      awayPct = Math.round((1 - lastProb.homeWinPercentage) * 100);
                    }
                  } else if (lastProb?.awayWinPercentage !== undefined) {
                    awayPct = Math.round(lastProb.awayWinPercentage * 100);
                    homePct = Math.round((1 - lastProb.awayWinPercentage) * 100);
                  }
                  
                  return (
                    <>
                      {/* Away Team Win Probability */}
                      <div className="flex justify-between items-center py-3">
                        <div className="flex items-center">
                          <TeamLogo
                            src={awayTeam?.team?.logo || awayTeam?.team?.logos?.[0]?.href}
                            teamName={awayTeam?.team?.abbreviation}
                            alt={awayTeam?.team?.displayName || 'Away Team'}
                            className="w-6 h-6 mr-2"
                          />
                          <span className="font-medium">{awayTeam?.team?.abbreviation || 'Away'}</span>
                        </div>
                        <div className="text-xl font-bold">
                          {awayPct !== 'N/A' ? `${awayPct}%` : 'N/A'}
                        </div>
                      </div>
                      
                      {/* Home Team Win Probability */}
                      <div className="flex justify-between items-center py-3">
                        <div className="flex items-center">
                          <TeamLogo
                            src={homeTeam?.team?.logo || homeTeam?.team?.logos?.[0]?.href}
                            teamName={homeTeam?.team?.abbreviation}
                            alt={homeTeam?.team?.displayName || 'Home Team'}
                            className="w-6 h-6 mr-2"
                          />
                          <span className="font-medium">{homeTeam?.team?.abbreviation || 'Home'}</span>
                        </div>
                        <div className="text-xl font-bold">
                          {homePct !== 'N/A' ? `${homePct}%` : 'N/A'}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            </div>
          </div>
        )}

      <div className="game-detail-grid">
        {gameInfo && (
          <section className="game-detail-panel">
            <h3 className="game-detail-heading">Game Information</h3>
            <dl className="game-info-list">
              {gameInfo.attendance != null && (
                <div><dt>Attendance</dt><dd>{String(gameInfo.attendance).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}</dd></div>
              )}
              {header?.competitions?.[0]?.date && (
                <div><dt>Game time</dt><dd>{new Date(header.competitions[0].date).toLocaleDateString('en-US', {
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit'
                })}</dd></div>
              )}
              {gameInfo?.venue && (
                <div>
                  <dt>Venue</dt><dd>{String(gameInfo.venue.fullName || 'Stadium')}
                  {gameInfo.venue.address?.city ? ` • ${String(gameInfo.venue.address.city)}` : ''}
                  </dd>
                </div>
              )}
              {playoffSeriesHeadline && (
                <div><dt>Series</dt><dd>{playoffSeriesHeadline}</dd></div>
              )}
              {header?.season && (
                <div><dt>Season</dt><dd>{header.season.year} {header.season.type === 2 ? 'Regular Season' : header.season.type === 3 ? 'Playoffs' : 'Preseason'}</dd></div>
              )}
              {header?.week && (
                <div><dt>Week</dt><dd>{header.week}</dd></div>
              )}
              {gameInfo.weather && gameInfo.weather.displayValue && gameInfo.weather.displayValue !== '[object Object]' && (
                <div><dt>Weather</dt><dd>{gameInfo.weather.displayValue}</dd></div>
              )}
              {gameInfo.weather?.temperature != null && (
                <div><dt>Temperature</dt><dd>{gameInfo.weather.temperature}°F</dd></div>
              )}
              {gameInfo.officials && Array.isArray(gameInfo.officials) && gameInfo.officials.length > 0 && (
                <div>
                  <dt>Officials</dt>
                  <dd><ul>
                    {gameInfo.officials.map((official, idx) => (
                      <li key={idx}>
                        {String(official?.position?.name || official?.position || 'Official')}: {String(official?.displayName || official?.name || 'N/A')}
                      </li>
                    ))}
                  </ul></dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {(bettingLines.length > 0 || getSportLower() === 'nfl') && (
          <section className="game-detail-panel">
            <h3 className="game-detail-heading">Pre-Game Betting Lines</h3>
            {bettingLines.length > 0 ? (
            <div className="game-odds-providers">
              {bettingLines.map((provider, idx) => (
                <div key={idx} className="game-odds-provider">
                  <h4>
                    {provider?.provider?.name || `Sportsbook ${idx + 1}`}
                  </h4>
                  <div className="game-odds-grid">
                    <div className="game-odds-item">
                      <span className="game-detail-caption">Spread · {homeTeam?.team?.abbreviation || 'H'}</span>
                      <strong>
                        {provider?.spread !== undefined && provider.spread !== null
                          ? provider.spread !== 0 
                            ? (provider.spread > 0 ? '+' : '') + provider.spread 
                            : 'PK'
                          : '-'}
                      </strong>
                    </div>
                    <div className="game-odds-item">
                      <span className="game-detail-caption">Over / Under</span>
                      <strong>
                        {provider?.overUnder !== undefined && provider.overUnder !== null
                          ? provider.overUnder
                          : '-'}
                      </strong>
                    </div>
                    <div className="game-odds-item game-odds-moneyline">
                      <span className="game-detail-caption">Moneyline</span>
                      <div><span>{homeTeam?.team?.abbreviation || 'H'}</span><strong>
                        {provider?.homeTeamOdds?.moneyLine != null
                          ? (provider.homeTeamOdds.moneyLine > 0 ? '+' : '') + provider.homeTeamOdds.moneyLine : '-'}
                      </strong></div>
                      <div><span>{awayTeam?.team?.abbreviation || 'A'}</span><strong>
                        {provider?.awayTeamOdds?.moneyLine != null
                          ? (provider.awayTeamOdds.moneyLine > 0 ? '+' : '') + provider.awayTeamOdds.moneyLine : '-'}
                      </strong></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            ) : (
              <p className="game-detail-empty">No betting lines are currently available for this NFL game.</p>
            )}
            <p className="game-odds-disclaimer">Lines from various sportsbooks. Always verify with official source.</p>
          </section>
        )}
      </div>



        {/* Drives Summary */}
        {drives && drives.current && (
          <div className="game-detail-panel game-detail-followup">
            <h3 className="game-detail-heading">Current Drive</h3>
            <div className="text-sm space-y-1">
              {drives.current.team && (
                <div className="flex items-center mb-2">
                  <TeamLogo
                    src={drives.current.team.logo}
                    teamName={drives.current.team.abbreviation}
                    alt={drives.current.team.name || 'Team'}
                    className="w-6 h-6 mr-2"
                  />
                  <span className="font-medium">{String(drives.current.team.abbreviation || 'Team')} Drive</span>
                </div>
              )}
              <p><span className="font-medium">Plays:</span> {String(drives.current.plays || 0)}</p>
              <p><span className="font-medium">Yards:</span> {String(drives.current.yards || 0)}</p>
              <p><span className="font-medium">Time:</span> {String(drives.current.timeElapsed?.displayValue || drives.current.timeElapsed || 'N/A')}</p>
            </div>
          </div>
        )}

        {/* Broadcasts */}
        {/* Removed: Broadcast Information section to make room for Win Probability */}

      {/* Recent News */}
      {news?.articles && Array.isArray(news.articles) && news.articles.length > 0 && (
        <section className="game-detail-panel game-detail-followup">
          <h3 className="game-detail-heading">Recent News</h3>
          <ul className="game-news-list">
            {news.articles.slice(0, 3).map((article, idx) => (
              <li key={idx}>
                <h4>
                  {article?.links?.web?.href ? (
                    <a 
                      href={article.links.web.href} 
                      target="_blank" 
                      rel="noopener noreferrer"
                    >
                      {article?.headline || 'No Title'}
                    </a>
                  ) : (
                    <span>{article?.headline || 'No Title'}</span>
                  )}
                </h4>
                <p>{article?.description || 'No description available.'}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}