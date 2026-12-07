# React + Vite

## Sports seasons

Standings and team pages use ESPN season metadata. If ESPN reports an upcoming
season whose `startDate` is still in the future, the app defaults to the previous
season; the start date includes preseason. Standings allow selecting older years.
NFL schedule weeks come from ESPN, and bracket seeds reflect ESPN's standings
and may be provisional. The bracket and leaderboard remain controlled by the
existing feature flags.

Run the season rollover tests with `node --test src/utils/season.test.js`.

MLB team pages read standing stats from ESPN's standings response, supporting
both league-level and division-level entries. The team-detail response does not
always include a separate `statistics` array. The eight cards show wins, losses,
win percentage (converted from ESPN's display value), average runs scored,
average runs allowed, average run differential, streak, and last-ten record.
Run the MLB stats tests with `node --test src/leagues/mlb/teamStats.test.js`.

Team details and rosters are fetched through the backend. In development on
`localhost` or `127.0.0.1`, start the Express backend on port 3001; the frontend
uses the same hostname by default. Set `VITE_API_BASE_URL` to use a different
backend URL. Deployed frontend builds use the production backend by default.
Deploy the backend proxy before deploying a frontend that uses it.

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
