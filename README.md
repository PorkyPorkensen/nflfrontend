# React + Vite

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
