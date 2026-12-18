# TaskFlow Client

Web app for **TaskFlow**, a project management platform: workspaces, projects, a drag-and-drop task board, time tracking, supervisor reviews, points, reports and real-time updates.

**Stack:** React 19, Vite 8, Tailwind CSS 4, React Router 7, TanStack Query, @dnd-kit, Recharts, Socket.IO client.
The API is the separate [`server`](../server) project. It must be running (or deployed) to sign in.

## Features

- **Work:** board, list and calendar views; filters and saved views; bulk edit; blockers; repeating tasks; file attachments; `@mentions`; timer; review flow; problem flags
- **People and points:** leaderboard, badges, streaks, roles (Owner, Admin, Supervisor, Member, SuperAdmin)
- **Reports:** charts, workload, timesheets, burndown and velocity, CSV export, activity log
- **Site Owner area:** sidebar with Dashboard, Visitors (cookie-free page views), SEO check, Loading speed, Site health, Billing and Developer settings
- **Plans and billing:** Free, Pro ($9) and Business ($30) with Stripe in **test mode** only (no real money)
- **Everything else:** interactive tutorials, global search (`Ctrl+K`), light/dark theme, works at 360px width, keyboard and screen-reader friendly

## Quick start

Requires **Node.js 22.12+**.

```bash
cd client
npm install
cp .env.example .env     # Windows: copy .env.example .env
npm run dev              # http://localhost:5173 (proxies /api to http://localhost:5000)
```

| Command | What it does |
| :--- | :--- |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the build locally |
| `npm test` | Run the tests (Vitest + Testing Library) |

## Environment variables

Copy `.env.example` to `.env`. Never commit `.env`. Every `VITE_` value ends up in the built files, so **never put a secret here**.

| Variable | Meaning |
| :--- | :--- |
| `VITE_API_BASE_URL` | API address including `/api`, e.g. `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Real-time server (the API address without `/api`) |
| `VITE_SITE_URL` | Public address of this site, no trailing slash. Used for the canonical link and share tags in `index.html` |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe **publishable test** key (`pk_test_...`) |
| `VITE_GOOGLE_CLIENT_ID` | Google sign-in (optional) |
| `VITE_VAPID_PUBLIC_KEY` | Web push public key (optional) |
| `VITE_SHOW_DEMO_ACCOUNTS` | Demo login cards: shown in development, hidden in production unless `true` |
| `VITE_USE_BEARER_FALLBACK` | `true` only for browsers that block third-party cookies (less safe) |

## Deploy (Netlify)

| Setting | Value |
| :--- | :--- |
| Base directory | `client` (leave empty if `client` is its own repo) |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Environment variables | the `VITE_` values above |

`public/_redirects` makes page refreshes and shared links work, and `public/_headers` sets security and cache headers. Other hosts (Vercel, Cloudflare Pages): same build, output `dist`, rewrite all paths to `/index.html`.

If the app and API are on different domains, see the "different domains" section in the server README (`CLIENT_URL`, HTTPS, cookies).

## Learn more

The full, detailed README (pages, folder map, feature notes, accessibility) is in [`docs/FULL_README.md`](docs/FULL_README.md).

## License

MIT
