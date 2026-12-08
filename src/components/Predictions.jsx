import { useEffect, useState } from 'react';
import { useAuth } from '../auth/AuthContext';
import { easternDate, fetchEligibleGames, fetchPredictions, isBeforePickCutoff, predictionRequest } from '../utils/predictions';
import TeamLogo from './TeamLogo';

const apiUrl = import.meta.env.VITE_PREDICTIONS_API_URL;

export default function Predictions() {
  const { currentUser, signIn } = useAuth();
  const [signInError, setSignInError] = useState('');

  if (!currentUser) {
    const handleSignIn = async () => {
      try {
        setSignInError('');
        await signIn();
      } catch (error) {
        console.error('Unable to start sign-in:', error);
        setSignInError('Unable to start sign-in. Please try again.');
      }
    };
    return (
      <div className="predictions-page">
        <p className="eyebrow">DAILY PICKS</p>
        <h1>Predictions<span className="accent-dot">.</span></h1>
        <div className="predictions-panel">
          <h2>Make your picks</h2>
          <p>Sign in to pick winners for today&apos;s games.</p>
          <button type="button" className="header-auth" onClick={handleSignIn}>Sign in</button>
          {signInError && <p className="predictions-error" role="alert">{signInError}</p>}
        </div>
      </div>
    );
  }
  return <SignedInPredictions key={currentUser.uid} />;
}

function SignedInPredictions() {
  const { getAccessToken } = useAuth();
  const [now, setNow] = useState(() => new Date());
  const [games, setGames] = useState([]);
  const [failedLeagues, setFailedLeagues] = useState([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [loadingPicks, setLoadingPicks] = useState(true);
  const [picksError, setPicksError] = useState('');
  const [settlementIncomplete, setSettlementIncomplete] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState('');
  const [reload, setReload] = useState(0);
  const today = easternDate(now);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchEligibleGames(today, controller.signal).then(({ games: nextGames, failedLeagues: failed }) => {
      if (!controller.signal.aborted) {
        setGames(nextGames);
        setFailedLeagues(failed);
        setLoadingGames(false);
      }
    });
    return () => controller.abort();
  }, [today, reload]);

  useEffect(() => {
    const controller = new AbortController();
    fetchPredictions(apiUrl, getAccessToken, controller.signal)
      .then(({ predictions: items, settlementIncomplete: incomplete }) => {
        if (!controller.signal.aborted) {
          setPredictions(items);
          setSettlementIncomplete(incomplete);
          setPicksError('');
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          console.error('Unable to load predictions:', error);
          setPicksError(error.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingPicks(false);
      });
    return () => controller.abort();
  }, [getAccessToken, reload]);

  const refresh = () => {
    setLoadingGames(true);
    setLoadingPicks(true);
    setSaveError('');
    setReload((value) => value + 1);
  };

  const savePick = async (game, team) => {
    const timestamp = new Date();
    if (!isBeforePickCutoff(game.startsAt, timestamp)) {
      setNow(timestamp);
      setSaveError('Picks close 10 seconds before the scheduled start. Refresh your picks.');
      return;
    }
    setSaving(`${game.league}#${game.eventId}`);
    setSaveError('');
    try {
      const result = await predictionRequest(apiUrl, getAccessToken, {
        method: 'PUT',
        body: { league: game.league, eventId: game.eventId, teamId: team.id },
      });
      if (!result.prediction || result.prediction.league !== game.league || result.prediction.eventId !== game.eventId) {
        throw new Error('The predictions service returned an invalid response. Refresh your picks.');
      }
      setPredictions((items) => [
        ...items.filter((item) => item.league !== game.league || item.eventId !== game.eventId),
        result.prediction,
      ]);
    } catch (error) {
      console.error('Unable to save prediction:', error);
      setSaveError(`${error.message} Refresh your picks to confirm what was saved.`);
    } finally {
      setSaving('');
    }
  };

  const availableGames = games.filter((game) => isBeforePickCutoff(game.startsAt, now));
  const sortedPicks = [...predictions].sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  const wins = predictions.filter((pick) => pick.result === 'won').length;
  const losses = predictions.filter((pick) => pick.result === 'lost').length;
  const voids = predictions.filter((pick) => pick.result === 'void').length;
  const accuracy = wins + losses > 0 ? `${Math.round(wins / (wins + losses) * 100)}%` : '—';

  return (
    <div className="predictions-page">
      <p className="eyebrow">DAILY PICKS</p>
      <h1>Predictions<span className="accent-dot">.</span></h1>
      <p className="predictions-intro">Pick winners for today&apos;s games. Picks and edits close 10 seconds before the scheduled start. Dates and times are Eastern.</p>
      <p className="predictions-note">Development testing has no daily pick limit. Results update when you open or refresh this page.</p>
      <button type="button" className="predictions-refresh" onClick={refresh} disabled={loadingGames || loadingPicks || Boolean(saving)}>
        Refresh games and picks
      </button>
      {(picksError || saveError) && <p className="predictions-error" role="alert">{picksError || saveError}</p>}
      {failedLeagues.length > 0 && <p className="predictions-error" role="alert">Could not load {failedLeagues.join(', ')} games. Refresh to try again.</p>}
      {settlementIncomplete && <p className="predictions-error" role="alert">Some results could not be checked. Refresh to try again.</p>}

      <section className="predictions-section">
        <div className="predictions-heading"><h2>Available games</h2><span>{today} ET</span></div>
        {loadingGames ? <p className="predictions-muted">Loading games...</p> :
          availableGames.length === 0 ? <p className="predictions-muted">No eligible games are available right now.</p> :
          <div className="predictions-grid">
            {availableGames.map((game) => {
              const picked = predictions.find((item) => item.league === game.league && item.eventId === game.eventId);
              const isSaving = saving === `${game.league}#${game.eventId}`;
              return (
                <article className="predictions-game" key={`${game.league}#${game.eventId}`}>
                  <div className="predictions-game-meta">
                    <strong>{game.league.toUpperCase()}</strong>
                    <time dateTime={game.startsAt}>{new Date(game.startsAt).toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', timeZoneName: 'short' })}</time>
                  </div>
                  {game.teams.map((team) => (
                    <button
                      type="button"
                      key={team.id}
                      className={`prediction-team${picked?.teamId === team.id ? ' is-picked' : ''}`}
                      aria-pressed={picked?.teamId === team.id}
                      disabled={loadingPicks || Boolean(picksError) || Boolean(saveError) || Boolean(saving)}
                      onClick={() => savePick(game, team)}
                    >
                      <TeamLogo src={team.logo} teamName={team.name} alt="" />
                      <span>{team.name}</span>
                      {picked?.teamId === team.id && <strong>Picked</strong>}
                    </button>
                  ))}
                  <p className="predictions-game-hint">{isSaving ? 'Saving pick...' : picked ? 'Select the other team to change your pick.' : 'Select a winner.'}</p>
                </article>
              );
            })}
          </div>}
      </section>

      <section className="predictions-section">
        <div className="predictions-heading"><h2>Your picks</h2><span>{predictions.length} saved</span></div>
        {!loadingPicks && !picksError && <p className="predictions-record">{wins} won &middot; {losses} lost &middot; {voids} void &middot; {accuracy} accuracy <span>(void picks excluded)</span></p>}
        {loadingPicks ? <p className="predictions-muted">Loading your picks...</p> :
          picksError ? <p className="predictions-muted">Your picks could not be loaded.</p> :
          sortedPicks.length === 0 ? <p className="predictions-muted">No picks yet.</p> :
          <ul className="predictions-list">
            {sortedPicks.map((pick) => (
              <li key={`${pick.league}#${pick.eventId}`}>
                <strong>{pick.teamName}</strong>
                <span>{pick.league.toUpperCase()} &middot; {pick.gameDate} ET &middot; <strong className={`prediction-result is-${pick.result || 'pending'}`}>{({ won: 'Won', lost: 'Lost', void: 'Void', pending: 'Pending' })[pick.result || 'pending']}</strong></span>
              </li>
            ))}
          </ul>}
      </section>
    </div>
  );
}
