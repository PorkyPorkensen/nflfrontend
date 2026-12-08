// Cognito is used whenever its public configuration is present (via .env.production
// for live builds or the ignored .env.cognito*.local files for local modes);
// otherwise the app falls back to the legacy Firebase provider.
export const cognitoConfigured = Boolean(
  import.meta.env.VITE_COGNITO_USER_POOL_ID &&
  import.meta.env.VITE_COGNITO_CLIENT_ID &&
  import.meta.env.VITE_COGNITO_DOMAIN
);

// Predictions require Cognito plus the predictions API address. The production-pool
// local test mode intentionally omits the API address, which disables predictions.
export const predictionsEnabled = cognitoConfigured &&
  Boolean(import.meta.env.VITE_PREDICTIONS_API_URL);
