import { useEffect, useState } from 'react';
import useCurrentSeason from './useCurrentSeason';
import { getNflWeek } from '../utils/season';

export default function useNflWeek() {
  const { season, seasonError } = useCurrentSeason('nfl');
  const [week, setWeek] = useState(null);
  const [weekError, setWeekError] = useState(null);

  useEffect(() => {
    if (season === null) return;
    const controller = new AbortController();
    async function loadWeek() {
      try {
        const response = await fetch('https://site.api.espn.com/apis/site/v2/sports/football/nfl/scoreboard', { signal: controller.signal });
        if (!response.ok) throw new Error(`ESPN returned ${response.status}`);
        const data = await response.json();
        setWeek(getNflWeek(data, season));
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error fetching NFL week:', error);
          setWeekError(error.message);
        }
      }
    }
    loadWeek();
    return () => controller.abort();
  }, [season]);

  return { season, week, setWeek, weekError: seasonError || weekError };
}
