# React + Vite

## Appearance

The header theme toggle switches between light and dark mode and saves the
preference in browser local storage. Without a saved preference, the app uses
the system color scheme. The redesign uses the existing league artwork in
`public`; no additional images are required.

## Cognito sign-in

The app signs in with Amazon Cognito whenever the public Cognito configuration
(`VITE_COGNITO_USER_POOL_ID`, `VITE_COGNITO_CLIENT_ID`, and
`VITE_COGNITO_DOMAIN`) is present; otherwise it falls back to the legacy
Firebase provider. Production builds read the committed `.env.production`,
which holds only public identifiers for the production user pool, the live
website app client, and the production predictions API. The sign-in redirect
uses the current origin, so every origin that serves the app — including
`https://www.sportsync.cc` and `https://sportsync.cc` — must be registered on
the app client as both a callback and a sign-out URL (with a trailing slash),
and the client must have a managed login style assigned. Existing Firebase
accounts do not migrate; users create new Cognito accounts.

The Android (Capacitor) app wraps the same production build. Its WebView origin
is `https://localhost`, so that origin must also be registered on the app
client as a callback and sign-out URL and allowed in the predictions API CORS,
and `capacitor.config.json` allowlists the Cognito login domain for WebView
navigation. Email sign-in works in the app; Google blocks OAuth inside
embedded WebViews, so Google sign-in requires a native browser flow (Custom
Tabs with a deep-link redirect and a dedicated mobile app client) before a
store release.

The predictions page and nav link appear whenever Cognito is configured and
`VITE_PREDICTIONS_API_URL` is also set. The production predictions API requires
the live app client's tokens and only allows the production origins in CORS.

To test Cognito locally against the development pool, put the public user pool
ID, app client ID, and Cognito domain in the ignored `.env.cognito.local` file
as `VITE_COGNITO_USER_POOL_ID`,
`VITE_COGNITO_CLIENT_ID`, and `VITE_COGNITO_DOMAIN`, then run:

```bash
npm run dev:cognito
```

Open `http://localhost:5173/`. The public app client must have no client secret;
its managed login configuration needs the authorization code grant, `openid`,
`email`, and `profile` scopes, and `http://localhost:5173/` as both a callback
and a sign-out URL. The app uses PKCE. The command requires port 5173 instead
of silently switching to a port that Cognito does not allow.

Cognito development sign-in and predictions use this development mode. Set
`VITE_PREDICTIONS_API_URL` in `.env.cognito.local` to the separate development
HTTP API invoke URL, then restart Vite. Its `GET /predictions` and
`PUT /predictions` routes must both use the Cognito JWT authorizer with the
`openid` scope; CORS must allow `http://localhost:5173`, GET, PUT, OPTIONS,
Authorization, and Content-Type. The browser sends the Cognito access token.
Picks are for the current Eastern calendar day and close 10 seconds before the
scheduled start. Development has no daily cap. When predictions are loaded, the
API checks ESPN for unsettled games and saves confirmed results for that user.
Ties and canceled games are void and excluded from accuracy; postponed games
remain pending. Results are not checked in the background, and settled results
are not automatically revised if ESPN later corrects them. The leaderboard is
not implemented. Existing Firebase accounts and old Firebase-authenticated
bracket endpoints do not migrate automatically.

To test a separate production pool locally without connecting the live site,
create a separate public test app client in that pool with the same scopes and
localhost callback/sign-out URLs. Put its public pool ID, test client ID, and
domain in the ignored `.env.cognito-prod-test.local` using the same
`VITE_COGNITO_*` variable names, then run `npm run dev:cognito-prod-test`.
This mode uses the production pool and creates real production-pool accounts;
it disables predictions (its env file omits `VITE_PREDICTIONS_API_URL`) and
leaves the normal Cognito development mode and the production build unchanged.

## Backend API

Production builds default to the API Gateway HTTP API configured in
`src/config/api.js`. It supports health checks and ESPN team/roster proxies only,
not the old database-backed routes.

Set `VITE_API_BASE_URL` to override the API address. For local testing against
AWS, add this to the ignored `.env.development.local` file and restart Vite:

```dotenv
VITE_API_BASE_URL=https://38eh5u4p7h.execute-api.us-east-1.amazonaws.com
```

Without an override, local development uses the local Express server on port
3001. Vite embeds API addresses at build time, so changing a hosting environment
variable requires a new frontend deployment.

API Gateway CORS must allow the exact frontend origin, including
`https://www.sportsync.cc` for production and `http://localhost:5173` for local
development. Origins do not include a trailing slash. Keep the old Beanstalk
deployment workflow disabled.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Branding (Step 2)

1. Put your logo source file in `assets/logo.png` (or `assets/icon.png`).
2. Run `npm run branding:sync`.
3. Reopen or rerun the app in Android Studio to confirm icon/splash updates.

More details are in `assets/README.md`.

## Important Note About Current Node Version

You are on Node `22.11.0`, and Vite reports it wants `22.12+` (or `20.19+`).
Builds still worked, but upgrading Node will avoid warning noise and future breakage.

## Suggested Next Step

Start Android Studio with `npm run android:open`, run the app in an emulator once, then we can do the next round together:

1. Native app icon/splash setup
2. Offline behavior and loading polish
3. Signed release build and Play Store checklist
