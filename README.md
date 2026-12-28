<p align="center"><img src=".github/assets/hero.png" alt="Rothko Cal: A visual planning toolkit for turning Google Calendar into an intentional, legible system" width="100%"></p>

<div align="center">

# Rothko Cal

**A visual planning toolkit for turning Google Calendar into an intentional, legible system.**

![Version](https://img.shields.io/badge/version-0.6.3-00D4C8)
![Python](https://img.shields.io/badge/-Python-3776AB?logo=python&logoColor=white)
![React](https://img.shields.io/badge/-React-61DAFB?logo=react&logoColor=black)

<!-- tbj:badges:start · managed by thebooleanjulian-brand — edits inside are overwritten -->
[![License](https://img.shields.io/badge/license-AGPLv3%20%2F%20Commercial-00E5FF)](LICENSE)
[![thebooleanjulian.dev](https://img.shields.io/badge/by-thebooleanjulian.dev-05060D)](https://thebooleanjulian.dev)
<!-- tbj:badges:end -->

</div>

---

## What it does

Rothko Cal is a small personal planning toolkit for making Google Calendar more intentional and visual. It's a web app with a dark, editorial-style weekly canvas that renders your real Google Calendar events at a glance, backed by a Python API that talks to the Calendar API directly (no local database, no stale sync). It also includes a Python script for migrating historical events into cleaner category calendars, and a color-mapping reference for separating category and status visually. It's built for individuals who want their calendar to feel more legible and structurally durable.

The original single-file HTML mockup (`calendar-canvas.html`) is kept in the repo as the design reference the real app was built from — it renders a hardcoded sample week and isn't wired to any data source.

## Features

- Weekly mood-board-style calendar canvas, now driven by live Google Calendar data instead of a mockup
- Timezone-aware week boundaries — the browser's IANA timezone is sent with every request so events land in the correct local day
- "The shelf" — a strip of the current week plus the past 4 weeks rendered as tiny seven-day thumbnails, aggregated server-side from real events
- Toggleable calendar legend — click any category other than "Personal" to hide/show its events on the canvas
- Export the week canvas or the shelf to PNG, JPG, or SVG
- Public landing page, and a full demo at `/demo` with invented events: no sign-in, no backend calls
- Google sign-in for your own week (per-session OAuth, read-only Calendar access)
- Google Calendar backfill script for reviewing and moving historical events into category-specific calendars
- Color-mapping documentation separating calendar-level categories from event-level statuses, sourced live from `colors().get()` rather than hardcoded hex values

## Screenshots

![Rothko Cal landing page: headline and demo buttons beside a week of coloured event blocks](assets/landing.jpg)

![The shelf: five weeks side by side, each with seven day columns](assets/shelf.jpg)

Live demo: [rothko-cal.thebooleanjulian.dev/demo](https://rothko-cal.thebooleanjulian.dev/demo)

## Tech Stack

| Layer | Choice |
|---|---|
| Backend API | Python (FastAPI), Google Calendar API via `google-api-python-client`, OAuth via Authlib |
| Frontend | React + Vite |
| Backfill script | Python |
| Production API | Cloudflare Worker (`worker/`), a JS port of the FastAPI backend: same routes, same session cookie |
| Deployment | One Cloudflare Worker serving the frontend and the API (`wrangler.jsonc`) |

## Project Structure

```
rothko-cal/
|-- backend/                       # FastAPI app — auth, Calendar API access, normalization
|   |-- app/
|   |-- category_config.json       # calendarId -> friendly category label
|   |-- requirements.txt
|   |-- Dockerfile
|   |-- .env.example
|   `-- tests/
|-- frontend/                      # React + Vite app — the real calendar canvas
|   |-- src/
|   `-- .env.example
|-- worker/                        # production API on Cloudflare Workers (port of backend/app) + tests
|-- wrangler.jsonc
|-- calendar-canvas.html           # original static mockup, kept as design reference
|-- backfill_calendar_categories.py
|-- CALENDAR_COLORS.md
|-- COMMERCIAL-LICENSE.md
|-- LICENSE
`-- README.md
```

## Running locally

**1. Create a Google OAuth client** (one-time, in [Google Cloud Console](https://console.cloud.google.com/)): enable the Calendar API, create an OAuth 2.0 Client ID (Web application), and add `http://localhost:8000/auth/callback` as an authorized redirect URI.

**2. Backend**

```
cd backend
python -m venv .venv && source .venv/bin/activate   # or .venv\Scripts\activate on Windows
pip install -r requirements.txt
cp .env.example .env   # fill in GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET / SESSION_SECRET
uvicorn app.main:app --reload
```

Edit `backend/category_config.json` to map your real calendar IDs (from Google Calendar > Settings > [calendar] > Integrate calendar) to friendly category labels — calendars not listed there are ignored by the app.

Run the normalization tests any time with `pytest backend/tests` (pure-function tests, no network/credentials needed).

**3. Frontend**

```
cd frontend
npm install
cp .env.example .env   # VITE_API_URL, defaults to http://localhost:8000
npm run dev
```

Open the printed `localhost:5173` URL, sign in with Google, and you should see your real week.

## Deploying (Cloudflare Workers)

One Worker (`wrangler.jsonc`, code in `worker/`) serves both hostnames: the built frontend at
`rothko-cal.thebooleanjulian.dev` and `/auth/*` + `/api/*` at `rothko-cal-backend.thebooleanjulian.dev`, which is the
redirect URI registered on the Google OAuth client. `npx wrangler deploy` builds the frontend first (`build.command`).

- Secrets: `npx wrangler secret put GOOGLE_CLIENT_ID` (and `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`).
- Vars in `wrangler.jsonc`: `GOOGLE_REDIRECT_URI`, `FRONTEND_ORIGIN`.
- Tests: `cd worker && node --test` (the normalization tests from `backend/tests`, ported, plus OAuth/session/API routes).
- `/healthz` reports whether the secrets are set.

`backend/` (FastAPI) is still the local-dev server and the reference implementation; the Worker mirrors it.

## Quick overview

This project is designed around two ideas:

1. Make time feel more legible through a visual weekly canvas.
2. Make calendar organization more durable by separating category and status into distinct layers.

## Versioning

This repository uses a simple major/minor version format:

- the first number increases for major milestones or structural changes
- the second number increases for minor feature updates, workflow improvements, or documentation refinements

## Status / Roadmap

**Done**

- [x] Standalone weekly calendar canvas mockup (`calendar-canvas.html`, kept as design reference)
- [x] Real login-gated web app (FastAPI + React) rendering live Google Calendar data
- [x] Prev/next week navigation and a real "shelf" of past weeks (was random mock data)
- [x] Calendar/event colors sourced live from `colors().get()` instead of hardcoded hex values
- [x] Category config moved to `backend/category_config.json` (JSON, no code changes needed)
- [x] Google Calendar backfill/migration script
- [x] Color-mapping reference for category vs status
- [x] Fixed timezone/date-boundary bug that could bucket events into the wrong day column
- [x] Let the frontend filter/toggle which categories are visible in the week view
- [x] Export the week canvas / shelf to PNG, JPG, or SVG
- [x] Shelf trimmed to current week + past 4 weeks (was 13)
- [x] Public landing page and no-login demo

**Planned / Suggestions**

- Add a simple visual review UI for approving or rejecting backfill actions
- Add automated tests for the backfill logic and category matching rules
- Add a `.env.example` / config scaffolding equivalent for the backfill script itself (the web app already has one)
- Different art display aesthetics (eg paintbrush strokes, solid colour blocks, textured blocks, etc)

### Near-term ideas
- Add an export/import workflow for saved category mappings and review decisions
- Add a simple review dashboard for approving or rejecting backfill actions visually

### Medium-term ideas
- Add support for recurring-event handling and smarter batch review in the backfill script
- Add richer calendar insights, such as workload summaries, travel patterns, and focus-block tracking
- Add automated testing for the backfill logic and category matching rules

### Longer-term ideas
- Turn the canvas into a more interactive planner with filters, toggles, and custom themes
- Add sync support for additional calendar providers or local export formats

## Suggested next steps

If you want to keep momentum, the best next move would be:

1. add a simple review UI for the backfill workflow
2. add automated tests for the backfill script's category matching rules
3. add an export/import workflow for saved category mappings and review decisions

## Changelog

### v0.6.3 — Event colours on the shelf
- Events with their own Google Calendar colour now show it on the shelf too, matching the week view

### v0.6.2 — Refresh button animation
- Only the refresh icon spins, not the button's border, and only for a refresh; changing weeks no longer triggers it

### v0.6.1 — Sticky header, toggles reach the shelf
- The header bar stays visible while scrolling
- Hiding or showing a calendar now updates the shelf and its exports too; `/api/weeks-summary` blocks include `category`
- The legend also lists calendars that only appear in the shelf's past weeks

### v0.6.0 — Unified UI and a seven-day shelf
- The signed-in app now uses Julian Unified UI, with the same header, footer and dark/light modes as the guest pages
- Each shelf week shows all seven days as columns, Sunday first; `/api/weeks-summary` blocks now include `day`
- Fixed overlapping events sometimes covering each other in the week view; three or more at once now get a lane each

### v0.5.0 — Landing page and demo
- Guests now get a landing page instead of a bare sign-in screen, with an interactive sample week
- Added `/demo`: the full app on invented events, with no sign-in and no backend calls
- Guest pages use Julian Unified UI, with dark and light modes; the signed-in app keeps its current look
- A failed Google sign-in now shows a message, and an unreachable backend no longer leaves the page on "Loading…"
- Fixed week and shelf exports coming out as a blank image

### v0.4.0 — Timezone fix, calendar toggles, and export
- Fixed a date-boundary bug where events could be bucketed into the wrong day column: `toISODate` was converting to UTC before slicing, and the backend was querying Google Calendar with the local week-start date incorrectly stamped as UTC
- The frontend now sends the browser's IANA timezone with every request; the backend uses it to build correctly-offset query windows via `zoneinfo`
- The week legend is now interactive — click any category other than "Personal" to hide/show its events on the canvas
- Added PNG/JPG/SVG export for both the week canvas and the shelf
- The shelf now shows the current week plus the past 4 weeks (was 13)

### v0.3.0 — Real backend and frontend
- Added a FastAPI backend (`backend/`) that authenticates with Google OAuth (login-gated, per-session) and serves normalized event/color data from the live Calendar API
- Added a React + Vite frontend (`frontend/`) that renders the weekly canvas and "the shelf" from real data, replacing the hardcoded mock week and random shelf blocks
- Added prev/next week navigation, sign-in/sign-out, and category config via `backend/category_config.json`
- Added unit tests for the event-normalization logic (`backend/tests`)
- `calendar-canvas.html` kept as the original static design mockup/reference

### v0.2.0 — Documentation and workflow refinement
- Clarified the category and status color model
- Improved the project structure around the backfill workflow
- Added a repository README with changelog and roadmap guidance

### v0.1.0 — Initial release
- Added the calendar canvas experience in `calendar-canvas.html`
- Added the Google Calendar backfill script for moving historical events into category calendars
- Added color-mapping documentation for category vs status distinctions

<!-- tbj:license:start · managed by tbj-brand — edits inside are overwritten -->
## License

This project is dual licensed.

- **Community Edition** — [GNU Affero General Public License v3 (AGPLv3)](LICENSE). Free to use, modify, and self-host. If you distribute a modified version or run it as a network service, you must make the corresponding source available.
- **Commercial License** — for organisations that want to embed, modify, or distribute this software without AGPLv3's obligations. See [COMMERCIAL-LICENSE.md](COMMERCIAL-LICENSE.md).
<!-- tbj:license:end -->

<!-- tbj:footer:start · managed by thebooleanjulian-brand — edits inside are overwritten -->
---

<div align="center">
<sub>Built by <a href="https://github.com/TheBooleanJulian">@TheBooleanJulian</a> · <a href="https://thebooleanjulian.dev">thebooleanjulian.dev</a></sub>
</div>
<!-- tbj:footer:end -->
