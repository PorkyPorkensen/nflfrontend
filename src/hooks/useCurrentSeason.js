import { useEffect, useState } from 'react';
import { getDefaultSeason, STANDINGS_URLS } from '../utils/season';

export default function useCurrentSeason(league) {
  const [season, setSeason] = useState(null);
  const [currentSeason, setCurrentSeason] = useState(null);
  const [seasonError, setSeasonError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadSeason() {
      try {
        const response = await fetch(STANDINGS_URLS[league], { signal: controller.signal });
        if (!response.ok) throw new Error(`ESPN returned ${response.status}`);
        const data = await response.json();
        const year = getDefaultSeason(data.season);
        setCurrentSeason(year);
        setSeason(year);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error(`Error fetching ${league.toUpperCase()} season:`, error);
          setSeasonError(error.message);
        }
      }
    }
    loadSeason();
    return () => controller.abort();
  }, [league]);

  return { season, setSeason, currentSeason, seasonError };
}
