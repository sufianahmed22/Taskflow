# TaskFlow Client

The web app for **TaskFlow**, a project management platform with workspaces, projects, a drag-and-drop task board, time tracking, supervisor reviews, points, reports and an activity log.

Built with **React 19**, **Vite 8**, **Tailwind CSS 4**, **React Router 7**, **TanStack Query**, **@dnd-kit**, **Recharts** and the **Socket.IO client**.

The API lives in the separate `server` project. You need it running (or a deployed one) to log in and use the app.

---

## Features

**Work**
- Task board with drag and drop, a "Move to..." menu on every card, list view and calendar view
- Tasks page with search, filters, sorting, **saved Views** (plus ready-made ones), a **Select tasks** mode with a bottom bar for bulk changes, and archive
- "Waits for" box on a task (blockers); blocked cards show a lock and a "Blocked" label
- Repeating tasks with a live preview of the next dates
- "Files" tab on every task (drag and drop or choose files, open, remove) and a paperclip count on cards
- Type `@` in a comment or project message to mention a teammate (keyboard friendly list)
- Time tracking timer on tasks, review flow (send for review, approve, send back), problem flags

**People and points**
- Leaderboard (week / month / all time; the full list is for the Owner and Admins, others see their own points), badges, streaks, points history and (for the Owner) point rules
- Settings: profile, text size and theme, email choices, calendar link, devices, two-step sign-in, weekly summary email (Owner)

**Reports and oversight**
- Reports page: summary cards, day/week grouping, late tasks by project, workload, timesheets (submit, approve, reject, CSV), burndown and velocity charts, CSV download, "Save as PDF"
- Activity page for Owners and Admins: filters, paging, CSV
- SuperAdmin page (read-only): workspaces, projects, users, **Growth** and **Feedback** tabs

**Help and accounts**
- Dashboard with charts, progress and a "How to use" tab written for each job (Owner, Admin, Project Supervisor, Team Member, SuperAdmin)
- Public **How to use** page at `/how-to-use`, a help panel (the "?" button) with steps for the page you are on, a getting-started checklist and a one-time board tour (can be replayed from the help panel)
- Real-time updates, one notification bell and a global search (`Ctrl+K`)
- Forgot password, new password and confirm-email pages; a yellow bar asks unconfirmed people to confirm their email; "Stop these emails" page opened from the link at the bottom of every email
- "Send feedback" button in the left menu
- Light and dark theme, text size setting (Normal / Large), respects "reduce motion"
- Works at phone width (360px) and with the keyboard and screen readers

---

## Pages and routes

| Route | Page | Who |
| :--- | :--- | :--- |
| `/`, `/about`, `/how-to-use`, `/privacy`, `/terms` | Public pages | everyone |
| `/login`, `/register`, `/join`, `/forgot-password`, `/reset-password`, `/verify-email`, `/unsubscribe` | Account pages | everyone |
| `/dashboard`, `/projects`, `/projects/:projectId`, `/tasks` | Work | signed-in |
| `/reports` | Reports | signed-in (what you see depends on your role) |
| `/leaderboard` | Leaderboard and badges (full list for Owner/Admin/SuperAdmin; others see only their own points) | signed-in |
| `/members` | Workspace members: list, invite, change role, remove | Owner, Admin |
| `/feedback` | Send feedback (a full page, no pop-up window) | signed-in (not SuperAdmin) |
| `/activity` | Activity log | Owner, Admin (and SuperAdmin) |
| `/settings` | Settings | signed-in (Owner-only cards are hidden for others) |
| `/admin` | SuperAdmin (read-only) | SuperAdmin |

The left menu shows Dashboard, Projects, Tasks, Leaderboard, Reports, Members (Owner/Admin only), Activity (Owner/Admin only), Settings and SuperAdmin (SuperAdmin only).

---

## Folder map

```
client/
  index.html
  vite.config.js
  public/
    netlify.toml     copy of the Netlify settings (see Deployment)
    _redirects       single-page-app rule (works on Netlify)
    _headers         security headers (works on Netlify)
    sw.js            service worker for push notifications
  src/
    api/             axios setup (axios.js) and the optional bearer-token store (tokenStore.js)
    components/
      admin/         GrowthTab
      audit/         AuditLog
      common/        auth card, mention text boxes, two-step login step, SEO, celebration
      feedback/      FeedbackButton, FeedbackList
      help/          help panel, how-to-use tab, board tour, onboarding checklist, guide blocks
      kanban/        task card, column, create/detail windows, repeat editor, blockers, attachments, calendar view
      layout/        AppLayout, PublicLayout, search window, verify-email bar
      notifications/ NotificationBell, NotificationModal
      points/        PointsHistory, Leaderboard, BadgeShelf
      project/       project discussion
      reports/       Workload, Timesheet, ProjectCharts
      settings/      CalendarCard, DevicesCard, TwoFactorCard, DisplayPreferences,
                     NotificationPreferences, PointRules, WeeklySummaryCard
      tasks/         ViewsMenu, BulkBar
      ui/            buttons, inputs, modal, badge, avatar, skeleton, info tip, confirm dialog
    content/         guides/ (How-to-use text per role) and labels.js (plain-language words)
    context/         Auth, Workspace, Theme, Socket
    hooks/           useMediaQuery, useMyJobs, useTaskPatchEvents
    pages/           one file per screen
    types/           TypeScript types for API answers (adminOverview.d.ts: GET /api/admin/overview)
    utils/           friendlyError (plain-language errors), mentions, guide search/progress, push, display helpers
    test/            test setup
```

Plain-language words shown on screen (for example "Waiting for review") live in `src/content/labels.js`. The text of every guide lives in `src/content/guides/`; a test (`guides.test.js`) checks the guides for banned technical words.

---

## Install and run

Requirements: **Node.js 22.12 or newer** and **npm 9+**.

```bash
cd client
npm install
cp .env.example .env     # on Windows: copy .env.example .env
# edit .env (see below)
npm run dev              # http://localhost:5173 (proxies /api to http://localhost:5000)
```

Other commands:

```bash
npm run build            # production build into dist/
npm run preview          # serve the build locally
npm test                 # vitest run (jsdom + Testing Library)
npx tsc --noEmit         # checks the TypeScript types in src/types
```

### Environment variables

Copy `.env.example` to `.env`. Never commit `.env`.

| Variable | Meaning |
| :--- | :--- |
| `VITE_API_BASE_URL` | Address of the API including `/api`, for example `http://localhost:5000/api` |
| `VITE_SOCKET_URL` | Address of the real-time server (the API address without `/api`) |
| `VITE_GOOGLE_CLIENT_ID` | Google sign-in (optional) |
| `VITE_VAPID_PUBLIC_KEY` | Web push public key (optional) |
| `VITE_USE_BEARER_FALLBACK` | `true` only if you must support browsers that block third-party cookies (less safe) |
| `VITE_SHOW_DEMO_ACCOUNTS` | Login page quick-fill cards. Not set: shown in development, hidden in a production build. `true` shows them on a demo site, `false` hides them everywhere |
| `VITE_SITE_OWNER_EMAIL` | Optional. The Site Owner's email (public, not a secret) so its login card can fill it. The password is never kept here |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Billing. The Stripe PUBLISHABLE TEST key (`pk_test_...`). Public by design. Never put a secret key (`sk_`) or webhook secret (`whsec_`) in any client file (a test checks this). Without it the checkout page says billing is not set up |

Variables starting with `VITE_` are put into the built files, so never put secrets in them.

---

## Feature notes

Where to find the code for each feature. All visible words are in `src/content/labels.js` (constant named below); help text is in `src/content/guides/` (ids named below).

| Feature | Code | Words | Guides |
| :--- | :--- | :--- | :--- |
| Repeating tasks | `components/kanban/RepeatEditor.jsx` (form with live "next dates", box on the new-task form and on an open task; copies show a note instead) | `REPEAT_TEXT` | `mem-repeat` |
| Files on tasks | `components/kanban/TaskAttachments.jsx` | `FILE_TEXT` | |
| Reports | `pages/ReportsPage.jsx`: summary cards, day/week switch, Recharts bar chart with a "Show the numbers as a table" option, tables, late tasks by project, CSV links, "Save as PDF" (print rules at the end of `index.css`; charts print as tables) | `REPORT_TEXT`, `EXTRA_REPORT_TEXT` | `mem-reports`, `mem-pdf` |
| Workload | `components/reports/Workload.jsx` (everyone but plain members; the Owner can change the limit) | `WORKLOAD_TEXT` | `owner-workload-limit` |
| Timesheets | `components/reports/Timesheet.jsx` (submit a week; Owner/Admin approve or reject; CSV) | `TIMESHEET_TEXT` | `mem-timesheet`, `admin-timesheets` |
| Burndown and velocity | `components/reports/ProjectCharts.jsx` (Recharts, each with a table) | `CHARTS_TEXT` | |
| Calendar link | `components/settings/CalendarCard.jsx` | `CALENDAR_TEXT` | `mem-calendar` |
| Points history and rules | `components/points/PointsHistory.jsx` ("My points" card, "Show older"), `components/settings/PointRules.jsx` (Owner-only, number checks and a preview sentence) | `POINTS_TEXT` | `mem-pointshistory`, `owner-point-rules` |
| Leaderboard and badges | `pages/LeaderboardPage.jsx`, `components/points/Leaderboard.jsx` (Owner and Admin: period choice, table, my place, streak, hide-me switch; team members and supervisors: only their own points and streak), `BadgeShelf.jsx` | `BOARD_TEXT` | `mem-leaderboard`, `mem-badges` |
| Two-step sign-in and devices | `components/common/TwoStepLogin.jsx` (second step with recovery-code option), `components/settings/TwoFactorCard.jsx` (QR from `qrcode.react`, typed key, recovery codes with copy/download), `DevicesCard.jsx`. `AuthContext` returns `{ twoFactor, ticket }` from `login` / `loginWithGoogle` and has `verifyTwoFactor` | `SECURITY_TEXT` | `mem-2fa`, `mem-devices` |
| Activity log | `pages/ActivityPage.jsx`, `components/audit/AuditLog.jsx` (filters, table, paging, CSV link) | `AUDIT_TEXT` | `admin-activity` |
| Growth tab | `components/admin/GrowthTab.jsx` (sign-ups chart with a table of the same numbers, active workspaces, retention, definition of "active") | `GROWTH_TEXT` | `sa-growth` |
| Views, selecting, waiting | `components/tasks/ViewsMenu.jsx`, `components/tasks/BulkBar.jsx` (one request per project; lists what failed), `components/kanban/TaskBlockers.jsx`, lock and "Blocked" label on `TaskCard.jsx` | `WORK_TEXT` | `mem-views`, `mem-select`, `mem-waits` |
| Weekly summary email | `components/settings/WeeklySummaryCard.jsx` (Owner only); `/unsubscribe` also handles the weekly link | `WEEKLY_TEXT` | |
| Feedback | `components/feedback/FeedbackButton.jsx` ("Send feedback" in the left menu; kind, note and an optional page-path tick box), `FeedbackList.jsx` (SuperAdmin tab) | `FEEDBACK_TEXT` | `mem-feedback`, `sa-feedback` |
| Email choices | `components/settings/NotificationPreferences.jsx`, `pages/UnsubscribePage.jsx` | `EMAIL_MODE_LABELS`, `EMAIL_GROUP_LABELS` | |
| Plain-language errors | `utils/friendlyError.js` (rules table; titles may be a function of the server message) | | "Problems" lists in `content/guides/shared.js` (for example `WORK_PROBLEMS`) |

### One notification bell
`AppLayout` mounts the bell and the help button only in the bar that is on screen, chosen with `hooks/useMediaQuery.js` (breakpoint 768px), so there is exactly one `data-tour="bell"`. The board tour picks the first visible target. The bell panel is `left-2 right-2` on phones (fits a 360px screen) and a 384px popup from 640px.

### Read-only SuperAdmin
Screens check `user.isSuperAdmin` and hide or disable every action (saving views, calendar link, feedback button, and so on). The server enforces this too; the screen is only a courtesy.

---

## Tests

```bash
npm test
```

Vitest with jsdom and Testing Library, 18 files: account pages, guides (including the banned-word check), mentions, repeat editor, attachments, reports, calendar, email choices, points, leaderboard, security, audit, work tools (views, selecting, blockers), reporting extras, feedback, the app layout and the notification bell. API calls are mocked; no server is needed.

---

## Deployment

### Netlify

Set these **in the Netlify dashboard** (Site configuration > Build and deploy):

| Setting | Value |
| :--- | :--- |
| Base directory | `client` if the repository still holds both folders; empty if `client` is its own repository |
| Build command | `npm run build` |
| Publish directory | `dist` |
| Environment variables | `VITE_API_BASE_URL`, `VITE_SOCKET_URL` (and any others you use) |

**Important about `netlify.toml`:** Netlify reads `netlify.toml` only from the base of the site, not from the publish folder. The copy in `public/netlify.toml` is therefore just a file that is copied into `dist/` and is **not applied as configuration**. Everything it would do is done by other files that Netlify does read from the publish folder:

- `public/_redirects` sends every address to `index.html` so page refreshes and shared links work. If you want Netlify to forward API calls to your server (which avoids cookie problems in Safari), add a line such as `/api/*  https://your-api.example.com/api/:splat  200` **above** the catch-all line.
- `public/_headers` adds the security headers.
- The build command and publish directory are the dashboard settings above.

### Other hosts (Vercel, Cloudflare Pages)

Build command `npm run build`, output `dist`, and a rewrite of all paths to `/index.html`.

---

## Connecting to the API on a different domain

The login cookie is set by the API. If the app and API are on different sites, follow the "different domains" section of the server README (`CLIENT_URL`, HTTPS, `NODE_ENV=production`). Requests use `withCredentials` and send an `X-Timezone` header so "today", "overdue" and week boundaries use the person's own time zone.

---

## Accessibility notes

- Every control can be used with the keyboard and has a visible focus ring.
- Dialogs trap focus, close with Esc and return focus to the button that opened them.
- Form errors are linked to their fields and announced.
- Buttons and links are at least 44px tall on touch screens.
- Charts have a "show the numbers as a table" alternative and print as tables.
- The notification bell is in the phone top bar on small screens; its list fits a 360px screen.
- Settings > Text size changes the whole app to Large. Motion switches off when the device asks for reduced motion.

## License

MIT

---

## Members, project team, feedback page and tasks from the project page

- **Members page (`pages/MembersPage.jsx`)**: the members list, invite form and role changes moved here from Settings. Invite choices come from `utils/roles.js`: the Owner can invite Member or Admin, an Admin can invite only Member, nobody can be invited as Owner. The server enforces the same rules.
- **Project team (`components/project/ProjectTeam.jsx`)**: inside the project's "Project Team & Supervisor" tab. The Owner, Admins and that project's supervisor see "Add team members" and a remove button; everyone else sees the list only. Uses `POST /projects/:id/members` and `DELETE /projects/:id/members/:userId`.
- **Feedback (`pages/FeedbackPage.jsx`, `components/feedback/FeedbackForm.jsx`)**: the old pop-up is gone. The menu button is a link to `/feedback`. The SuperAdmin reads the notes in the Feedback tab.
- **New task on the project page**: `ProjectDetailsPage` has a "New task" button, shown only to the Owner, Admins and that project's supervisor (`canAddTasksTo` in `utils/roles.js`). Team members and the SuperAdmin never see it, and the same rule hides the add buttons on the Tasks page (New Task, column "+", calendar "+"). `CreateTaskModal` takes `lockProject` and `projectTeamIds`, so the project is fixed and project people are listed first. New tasks from other people arrive live through the `task:created` socket event.
- **Types**: `types/adminOverview.d.ts` describes the `/api/admin/overview` answer (checked by `npx tsc --noEmit`).
- **Tests**: `MembersPage`, `ProjectTeam`, `CreateTaskModal`, `ProjectDetailsPage` and the feedback and leaderboard tests.

### Start and complete a project

`components/project/ProjectProgress.jsx` shows the status in plain words (Not started / In progress / Completed) and who started or completed it. People on the project team get **Start project** while it is not started. The team, the supervisor, Admins and the Owner get **Complete project** while it is in progress; it is disabled with a reason ("2 tasks are not done yet", or "Add at least one task") and asks before completing. It listens to the `project:updated` socket event, so everyone sees the change live. The server checks every rule again.

## Interactive tutorials

Two kinds of tutorial, both read-only and both safe for real data.

**Public tutorial (Home, About, How to use).** The "Take the tutorial" section lets a visitor choose Owner, Admin, Supervisor or Team member (no SuperAdmin view). The app then runs the real dashboard pages at the real URLs on top of a pretend server:

- `src/demo/demoApi.js` is a fake in-memory API (an axios adapter). `src/demo/sample.json` is anonymised sample data (all addresses end in `@sample.test`); dates are shifted at run time so it always looks current.
- `src/context/DemoContext.jsx` swaps `api.defaults.adapter` for the pretend server, re-mounts `AuthProvider`/`WorkspaceProvider` (with `persistChoice={false}`, so the saved "active workspace" is never read or written) and a `NoSocketProvider`. Leaving the tutorial restores the real adapter. No request reaches the real API, database or socket.
- The demo code is a lazy chunk (about 240 KB) loaded only when a tutorial starts.
- A banner reads "Tutorial mode: sample data, nothing is saved" with Exit and Restart.

**In-app tutorial (icon in the dashboard header).** Every signed-in role, including SuperAdmin, sees a "Tutorials" button. It asks which page, then tours the **real** page in look-only mode. `src/utils/tutorialLock.js` plus a request interceptor in `src/api/axios.js` refuse every non-GET request while locked; the page is also made `inert`. The lock is lifted on finish, Stop, Esc, route change and unmount. A step whose target is missing becomes a plain centred card.

Tour code: `src/components/tutorial/` (`TourContext`, `TourOverlay`, `RoleChooser`, `TutorialSection`, `TutorialButton`, `useStartDemoTutorial`), steps in `src/content/tutorials.js`, words in `TUTORIAL_TEXT` in `labels.js`. The older Kanban tour is paused while a tutorial runs.

Storage: `taskflow_tutorials_done` (list of finished pages, per browser) and `taskflow_welcome_tour_v1:<userId>` (the one-time "Take a quick tour?" question on the first visit to /dashboard, shown to Owner, Admin, Supervisor and Member; either answer is remembered). No new routes and no server change.

## Keeping the first load small

Only Home, Login, Register and the 404 page are in the main file. Every other page, and the signed-in shell (`AppLayout`), load on demand through `lazyPage()` in `src/utils/lazyPage.js`, so visitors on the public pages do not download the charts, drag-and-drop or dashboard code. `src/components/common/LazyBoundary.jsx` wraps the place where pages appear: a small loader while a file is fetched, and, if a file is gone because the site was updated while a tab was open, one automatic reload (guarded by `taskflow_chunk_reload_at` in sessionStorage) and then a plain "Reload the page" prompt. Shared libraries are grouped in `vite.config.js` (`codeSplitting.groups`): `vendor` (React and the router), `recharts`, `dndkit`. Add a new heavy page with `lazyPage(() => import(...))`, never with a plain import in `App.jsx`. The tutorial demo code stays a separate lazy chunk.

## A dashboard for people new to project tools

The dashboard starts with `components/dashboard/TodayPanel.jsx` ("What needs you now"): one plain sentence (for example "You have 1 late task and 1 task due today."), one big button, and up to five tasks. The wording and counting live in `src/utils/todayFocus.js` (everyday dates such as "Today", "Tomorrow", "3 days late"; leads also hear about work waiting for their check). Dashboard words are in `DASH_TEXT` in `content/labels.js`. Charts and project progress sit behind a "Show charts and project progress" button; the choice is remembered per browser in `taskflow_dashboard_more`. Nothing the dashboard calculates, and no permission, changed.

## Plans and billing (Stripe test mode)

- Pages: `/pricing` (public; also a section on the home page), `/billing/checkout?plan=pro|business` (Owner only), `/billing/success`, `/billing/cancelled`. Settings has a "Plan and billing" card.
- The card form is Stripe's embedded Checkout inside our own page, with an "Example cards you can use" panel next to it (Copy buttons). If Stripe's script cannot load, the page says so and offers a retry and Stripe's own hosted page.
- Every billing screen shows: "Sandbox: no real money is charged. Use the example cards below. Never type a real card number."
- The plan belongs to the PERSON and covers all workspaces they own. Plan names, prices and limits come from the server (`server/utils/plans.js`), not from this folder. A "See plans" notice appears on any page when the server answers `PLAN_LIMIT`, `WORKSPACE_LIMIT` or `SUBSCRIPTION_REQUIRED`.
- "Create workspace" first shows the person's plan and limits and the bigger plans; at the workspace limit it shows "Choose Pro / Choose Business" instead of the form. The Projects and Members pages show "x of y used" and switch the New project / Invite buttons off at the limit. A Free Owner sees a one-time welcome card on the dashboard.
- The billing data hooks (`hooks/useBilling.js`) keep answers for a minute; call `invalidateBilling()` after a change.
- The key is checked in the browser too: a key that is not `pk_test_...` turns checkout off.
