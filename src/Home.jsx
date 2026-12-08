import TeamLogo from "./components/TeamLogo";
import { formatScoreboardTeam } from "./utils/scoreboardTeam";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import GameDetailsModal from "./components/GameDetailsModal";
import logo from "../assets/logo.png";

export default function Home() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [nflGames, setNflGames] = useState([]);
  const [nbaGames, setNbaGames] = useState([]);
  const [nhlGames, setNhlGames] = useState([]);
  const [mlbGames, setMlbGames] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [showGameDetails, setShowGameDetails] = useState(false);
  const [selectedSport, setSelectedSport] = useState(null);
  const [expandedLeagues, setExpandedLeagues] = useState({});
  const [gamesPerRow, setGamesPerRow] = useState(4);

  // Calculate how many games fit in one row based on screen width
  useEffect(() => {
    const calculateGamesPerRow = () => {
      const cardWidth = 250; // 250px
      const gap = 16; // 1rem gap
      const effectiveWidth = cardWidth + gap;
      const available = window.innerWidth - 48; // 24px padding on each side
      const perRow = Math.floor(available / effectiveWidth);
      setGamesPerRow(Math.max(1, Math.min(perRow, 4))); // Min 1, max 8
    };

    calculateGamesPerRow();
    window.addEventListener('resize', calculateGamesPerRow);
    return () => window.removeEventListener('resize', calculateGamesPerRow);
  }, []);

  const leagues = [
    {
      name: "NFL",
      icon: "/nfl300.png",
      description: "National Football League",
      color: "from-blue-500 to-blue-600",
      image: "/nflLp.webp",
      path: "/nfl",
      status: "active"
    },
    {
      name: "NBA",
      icon: "/nba300.png",
      description: "National Basketball Association",
      color: "from-orange-500 to-orange-600",
      image: "/nbaLp.jpg",
      path: "/nba",
      status: "active"
    },
    {
      name: "NHL",
      icon: "/nhl300.png",
      description: "National Hockey League",
      color: "from-gray-700 to-gray-800",
      image: "/nhlLp.jpg",
      path: "/nhl",
      status: "active"
    },
    {
      name: "MLB",
      icon: "/mlb300.png",
      description: "Major League Baseball",
      color: "from-amber-600 to-amber-700",
      image: "/mlbBg.jpg",
      path: "/mlb",
      status: "active"
    }
  ];

  // Fetch games for all 3 sports
  const fetchAllGames = async () => {
    if (isInitialLoad) {
      setLoading(true);
    }

    try {
      // Format date as YYYYMMDD using local date values
      const year = selectedDate.getFullYear();
      const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
      const day = String(selectedDate.getDate()).padStart(2, '0');
      const dateStr = `${year}${month}${day}`;

      // Fetch NFL games
      const fetchNFL = async () => {
        try {
          const res = await fetch(
            `https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard?dates=${dateStr}`
          );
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
                period: event.status.period,
                clock: event.status.displayClock,
                homeTeam: formatScoreboardTeam(homeTeam),
                awayTeam: formatScoreboardTeam(awayTeam)
              };
            }) || [];
            setNflGames(games);
          }
        } catch (err) {
          console.error('Error fetching NFL games:', err);
          setNflGames([]);
        }
      };

      // Fetch NBA games
      const fetchNBA = async () => {
        try {
          const res = await fetch(
            `https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard?dates=${dateStr}`
          );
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
                period: event.status.period,
                clock: event.status.displayClock,
                homeTeam: formatScoreboardTeam(homeTeam),
                awayTeam: formatScoreboardTeam(awayTeam)
              };
            }) || [];
            setNbaGames(games);
          }
        } catch (err) {
          console.error('Error fetching NBA games:', err);
          setNbaGames([]);
        }
      };

      // Fetch NHL games
      const fetchNHL = async () => {
        try {
          const res = await fetch(
            `https://site.api.espn.com/apis/site/v2/sports/hockey/nhl/scoreboard?dates=${dateStr}`
          );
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
                period: event.status.period,
                clock: event.status.displayClock,
                homeTeam: formatScoreboardTeam(homeTeam),
                awayTeam: formatScoreboardTeam(awayTeam)
              };
            }) || [];
            setNhlGames(games);
          }
        } catch (err) {
          console.error('Error fetching NHL games:', err);
          setNhlGames([]);
        }
      };

      // Fetch MLB games
      const fetchMLB = async () => {
        try {
          const res = await fetch(
            `https://site.api.espn.com/apis/site/v2/sports/baseball/mlb/scoreboard?dates=${dateStr}`
          );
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
                period: event.status.period,
                clock: event.status.displayClock,
                homeTeam: formatScoreboardTeam(homeTeam),
                awayTeam: formatScoreboardTeam(awayTeam)
              };
            }) || [];
            setMlbGames(games);
          }
        } catch (err) {
          console.error('Error fetching MLB games:', err);
          setMlbGames([]);
        }
      };

      // Fetch all in parallel
      await Promise.all([fetchNFL(), fetchNBA(), fetchNHL(), fetchMLB()]);
      if (isInitialLoad) {
        setIsInitialLoad(false);
      }
    } catch (err) {
      console.error('Error fetching games:', err);
    } finally {
      if (isInitialLoad) {
        setLoading(false);
      }
    }
  };

  // Fetch when date changes
  useEffect(() => {
    fetchAllGames();
    setExpandedLeagues({}); // Collapse all sections when date changes
  }, [selectedDate]);

  // Auto-refresh every 30 seconds if there are live games
  useEffect(() => {
    const hasLiveGames = 
      nflGames.some(g => g.status === 'in') ||
      nbaGames.some(g => g.status === 'in') ||
      nhlGames.some(g => g.status === 'in') ||
      mlbGames.some(g => g.status === 'in');

    if (!hasLiveGames) return;

    const interval = setInterval(fetchAllGames, 30000);
    return () => clearInterval(interval);
  }, [nflGames, nbaGames, nhlGames, mlbGames, selectedDate]);

  // Handle date navigation
  const handlePreviousDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() - 1);
    setSelectedDate(newDate);
  };

  const handleNextDay = () => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + 1);
    setSelectedDate(newDate);
  };

  const handleToday = () => {
    setSelectedDate(new Date());
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const handleGameClick = (gameId, sport) => {
    setSelectedGameId(gameId);
    setSelectedSport(sport);
    setShowGameDetails(true);
  };

  const GameCard = ({ game, sport }) => {
    const statusDisplay = () => {
      if (game.status === 'in' && game.clock) {
        if (sport === 'nhl' && game.period > 3) {
          return `OT ${game.clock}`;
        } else if (sport === 'mlb') {
          // For MLB, statusText already contains "Top 8th" etc.
          return game.statusText;
        } else if (sport === 'nfl') {
          return `Q${game.period} ${game.clock}`;
        } else if (sport === 'nba') {
          return `Q${game.period} ${game.clock}`;
        }
      }
      return game.statusText;
    };

    return (
      <button
        type="button"
        className="game-card"
        onClick={() => handleGameClick(game.id, sport)}
      >
        <span className={`game-status${game.status === 'in' ? ' is-live' : ''}`}>{statusDisplay()}</span>
        {[game.awayTeam, game.homeTeam].map((team, index) => (
          <span className="game-team" key={index}>
            <span className="game-team-name"><TeamLogo src={team.logo} alt="" teamName={team.name} /><span>{team.abbreviation}</span></span>
            <span className="game-score">{team.score}</span>
          </span>
        ))}
        <span className="game-card-hint">Game details <span aria-hidden="true">→</span></span>
      </button>
    );
  };

  const SportSection = ({ sport, games, icon }) => {
    const isExpanded = expandedLeagues[sport] || false;
    const displayGames = isExpanded ? games : games.slice(0, gamesPerRow);

    return (
      <div className="schedule-league">
        <div className="schedule-league-heading">
          <img src={icon} alt="" />
          <h3>{sport.toUpperCase()}</h3>
          <span>{games.length} {games.length === 1 ? 'game' : 'games'}</span>
        </div>
        {games.length > 0 ? (
          <>
            <div className="game-grid">
              {displayGames.map(game => (
                <GameCard key={game.id} game={game} sport={sport} />
              ))}
            </div>
            {games.length > gamesPerRow && (
              <button
                onClick={() => setExpandedLeagues(prev => ({ ...prev, [sport]: !isExpanded }))}
                className="show-games-button"
              >
                {isExpanded ? 'Show Less' : `Show More (${games.length - gamesPerRow} more)`}
              </button>
            )}
          </>
        ) : (
          <p className="text-gray-500 font-roboto-condensed">No games scheduled for {formatDate(selectedDate)}</p>
        )}
      </div>
    );
  };

  const scheduledLeagues = [
    { sport: 'nfl', games: nflGames, icon: '/nfl300.png' },
    { sport: 'nba', games: nbaGames, icon: '/nba300.png' },
    { sport: 'nhl', games: nhlGames, icon: '/nhl300.png' },
    { sport: 'mlb', games: mlbGames, icon: '/mlb300.png' }
  ].filter(league => league.games.length > 0)
    .sort((a, b) => b.games.length - a.games.length);
  const allGamesEmpty = scheduledLeagues.length === 0;

  return (
    <div className="home-page">
      {/* Header */}
      <section className="home-hero">
        <div className="hero-copy">
          <p className="eyebrow"><span className="live-dot" /> YOUR SPORTS, IN SYNC</p>
          <h1>Every game.<br /><span>One place.</span></h1>
          <p>Scores, standings, and the stories behind the numbers. Follow every league, all season long.</p>
          <a href="#schedule" className="hero-link">Explore today's games <span aria-hidden="true">↗</span></a>
        </div>
        <div className="hero-art" aria-hidden="true">
          <span className="hero-art-caption">THE GAME NEVER STOPS</span>
          <span className="hero-art-label">FOUR LEAGUES. ONE HOME.</span>
          <div className="hero-orbit hero-orbit-one" /><div className="hero-orbit hero-orbit-two" />
          <img src={logo} className="hero-art-mark" alt="" />
        </div>
      </section>

      {/* League Selection Cards */}
      <section className="leagues-section">
        <div className="section-heading"><div><p className="eyebrow">PICK YOUR LEAGUE</p><h2>Find your game<span className="accent-dot">.</span></h2></div><p>Four leagues. Endless stories.</p></div>
      <div className="league-grid">
        {leagues.map((league) => (
          <Link
            key={league.name}
            to={league.path}
            className="league-card"
          >
            {/* Background image */}
            <div
              className="league-card-bg"
              style={{
                backgroundImage: `url('${league.image}')`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }}
            ></div>
            
            {/* Content */}
            <div className="league-card-content">
              <div>
                <img
                  src={league.icon}
                  alt=""
                  className="league-card-logo"
                />
                <h3>{league.name}</h3>
                <p>{league.description}</p>
              </div>
              
              <div className="league-card-link">
                <span>Explore</span>
                <svg className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>

          </Link>
        ))}
      </div>
      </section>

      {/* Live Games Section */}
        <section id="schedule" className="schedule-panel">
          <div className="schedule-heading">
            <div><p className="eyebrow">THE DAILY LINEUP</p><h2>Schedule<span className="accent-dot">.</span></h2></div>
            
            {/* Date Navigation */}
            <div className="date-nav-wrap">
              <div className="date-nav">
                <button 
                  onClick={handlePreviousDay}
                  aria-label="Previous day"
                >
                  ←
                </button>
                <div className="date-label">
                  {formatDate(selectedDate)}
                </div>
                <button 
                  onClick={handleNextDay}
                  aria-label="Next day"
                >
                  →
                </button>
              </div>
              {selectedDate.toDateString() !== new Date().toDateString() && (
                <button
                  onClick={handleToday}
                  className="today-button"
                >
                  Go to Today
                </button>
              )}
            </div>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-700"></div>
            </div>
          ) : allGamesEmpty ? (
            <p className="schedule-empty">No games scheduled for {formatDate(selectedDate)}.</p>
          ) : (
            <div className="space-y-8">
              {scheduledLeagues.map(league => (
                <SportSection key={league.sport} {...league} />
              ))}
            </div>
          )}
        </section>

      {/* Game Details Modal */}
      <GameDetailsModal
        gameId={selectedGameId}
        isOpen={showGameDetails}
        onClose={() => {
          setShowGameDetails(false);
          setSelectedGameId(null);
          setSelectedSport(null);
        }}
        sport={selectedSport}
      />

      {/* Features Preview */}
      <div className="features-panel bg-white rounded-lg shadow-md border border-gray-200 p-8 mb-8">
        <h3 className="text-2xl font-bold text-gray-800 mb-6">What We Offer</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-start">
            <div className="flex-shrink-0 mr-4">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-blue-500 text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Live Standings</h4>
              <p className="text-gray-600">
                Real-time league standings and rankings
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex-shrink-0 mr-4">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-green-500 text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Game Updates</h4>
              <p className="text-gray-600">
                Live scores and game information
              </p>
            </div>
          </div>

          <div className="flex items-start">
            <div className="flex-shrink-0 mr-4">
              <div className="flex items-center justify-center h-12 w-12 rounded-md bg-purple-500 text-white">
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-2">Player Stats</h4>
              <p className="text-gray-600">
                Explore the players behind every game
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}