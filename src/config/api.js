// API Configuration for SportSync Frontend
// This file centralizes all backend API endpoints

// Development vs Production API Base URL
const isDevelopment = import.meta.env.MODE === 'development';
const isLocalhost = ['localhost', '127.0.0.1'].includes(window.location.hostname);

// API Base URLs
const API_BASE_URLS = {
  // Local Express.js backend
  local: `http://${window.location.hostname}:3001`,
  // Production API Gateway HTTP API backed by the ESPN proxy Lambda
  production: 'https://38eh5u4p7h.execute-api.us-east-1.amazonaws.com',
};

// Choose which backend to use
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || (isDevelopment && isLocalhost ? API_BASE_URLS.local : API_BASE_URLS.production)).replace(/\/+$/, '');

// API Endpoints
export const API_ENDPOINTS = {
  // Health check
  health: `${API_BASE_URL}/api/health`,
  
  // Teams endpoints  
  teams: `${API_BASE_URL}/api/teams`,
  playoffTeams: (year) => `${API_BASE_URL}/api/teams/playoffs/${year}`,
  teamDetails: (league, teamId, season) => `${API_BASE_URL}/api/sports/${encodeURIComponent(league)}/teams/${encodeURIComponent(teamId)}${season == null ? '' : `?season=${encodeURIComponent(season)}`}`,
  teamRoster: (league, teamId) => `${API_BASE_URL}/api/sports/${encodeURIComponent(league)}/teams/${encodeURIComponent(teamId)}/roster`,
  
  // Brackets endpoints
  brackets: `${API_BASE_URL}/api/brackets`,
  userBrackets: `${API_BASE_URL}/api/user/brackets`,
  deleteUserBracket: (bracketId) => `${API_BASE_URL}/api/my-brackets/${bracketId}`,
  
  // User endpoints
  updateDisplayName: `${API_BASE_URL}/api/user/display-name`,

  // Leaderboard endpoints
  leaderboard: (year) => `${API_BASE_URL}/api/leaderboard/${year}`,
  
  // Mock results (for development/testing)
  mockResults: `${API_BASE_URL}/api/mock-results`,
  seededResults: `${API_BASE_URL}/api/mock-results/seeded`,
  
  // Simulated game results
  simulatedResults: (year) => `${API_BASE_URL}/api/simulated-results/${year}`,
};

// Helper function to make authenticated API calls
// Note: This requires the auth token to be passed from the component
export const makeAuthenticatedRequest = async (url, options = {}, authToken = null) => {
  try {
    let headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add auth token if provided
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(url, {
      ...options,
      headers,
    });

    return response;
  } catch (error) {
    console.error('API Request Error:', error);
    throw error;
  }
};

// Export for debugging
export const config = {
  isDevelopment,
  isLocalhost,
  currentBackend: import.meta.env.VITE_API_BASE_URL ? 'custom' : isDevelopment && isLocalhost ? 'local' : 'production',
  apiBaseUrl: API_BASE_URL,
};

console.log('🚀 API Configuration:', config);