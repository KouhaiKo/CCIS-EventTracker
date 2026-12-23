# CSU CCIS Event Tracker

A web-based event tracker for the College of Computing and Information Sciences (CCIS) at Caraga State University — Main Campus. Students discover and save college events, organizations submit listings for review, and the LSG Super Admin moderates what gets published.

## Overview

The app serves three roles, each with its own workspace:

| Role | What they can do |
|---|---|
| **Student** | Browse active/cancelled events, search and filter, view details, bookmark events into a personal saved list |
| **Organization Admin** (SITEs, ISS, CSS) | Create event listings (submitted as *Pending Request*), edit their own org's events, cancel listings |
| **LSG Super Admin** | Review pending submissions, approve or remove listings with a recorded reason, view all listings and moderation history |

Events move through a small status lifecycle:

```
Pending Request ──(LSG approves)──▶ Active
Pending Request ──(LSG removes)───▶ Removed
Active/Pending  ──(org cancels)───▶ Cancelled
Active          ──(LSG removes)───▶ Removed
```

Only `Active` and `Cancelled` listings are shown in the public student feed.

## Team Members
- Karl Cedric C. Palomo
- Julius Acaylar
- Rofelove Delos Reyes

## Tech Stack

- **Frontend**: React 19, Vite 8, Tailwind CSS 4, lucide-react
- **Backend**: Node.js, Express 5, PostgreSQL (`pg`), `bcrypt`, `jsonwebtoken`
- **Database**: PostgreSQL (Neon for production, local Postgres for development)
- **Deployment**: Vercel (frontend and backend as separate projects) + Neon
- **Linting**: oxlint

## Project Structure

```
ccis-event-tracker/
├── src/                          # Frontend
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── Sidebar.jsx
│   │   ├── AccountModal.jsx
│   │   ├── AuthViews.jsx         # LoginView, RegisterView
│   │   ├── StudentViews.jsx      # Discover, Calendar, Saved, Event Details
│   │   ├── OrgAdminViews.jsx     # Org events, Create/Edit event
│   │   └── LsgAdminViews.jsx     # Moderation, All Listings
│   ├── data/mockData.js          # Role profiles + initial seed-like data
│   ├── lib/
│   │   ├── api.js                # apiFetch helper + token storage
│   │   └── normalize.js          # snake_case → camelCase event adapter
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── server/                       # Backend
│   ├── index.js                  # Express routes
│   ├── db.js                     # pg Pool
│   ├── middleware/auth.js        # requireAuth, requireRole
│   ├── seed-admins.js            # Seeds org admin + LSG accounts
│   └── package.json
├── index.html
├── vite.config.js
├── .oxlintrc.json
└── package.json
```

## Running Locally

### Prerequisites

- Node.js 20+
- PostgreSQL 14+ running locally
- A `.env` file in `server/`

### 1. Database

Create a database and load the schema, then seed the initial data (organizations, events, and admin accounts).

### 2. Backend

```bash
cd server
npm install
# .env should contain:
#   DATABASE_URL=postgresql://postgres:password@localhost:5432/ccis_event_tracker
#   JWT_SECRET=some-long-random-string
#   PORT=5000
node index.js
```

Runs on `http://localhost:5000`.

### 3. Seed admin accounts

```bash
cd server
node seed-admins.js
```

Creates (or updates) the ORG_ADMIN accounts for SITEs, ISS, and CSS plus the LSG Super Admin account. Re-runnable — `ON CONFLICT (email) DO UPDATE` resets the password/role/org.

### 4. Frontend

```bash
npm install
npm run dev
```

Runs on `http://localhost:5173`. It calls the backend at `http://localhost:5000/api` by default (see `src/lib/api.js`).

### 5. Other scripts

```bash
npm run lint     # oxlint
npm run build    # production build
npm run preview  # preview the production build
```

## Environment Variables

### Backend (`server/`)

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | HMAC key for signing/verifying JWTs |
| `PORT` | Server port (defaults to 5000) |
| `CLIENT_ORIGIN` | Allowed CORS origin (frontend URL) |

### Frontend (root, for Vercel)

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the backend API, e.g. `https://server-mu-six-77.vercel.app/api` |

## API Reference

All routes are prefixed with `/api`. Authenticated routes expect `Authorization: Bearer <token>`.

### Auth

| Method | Route | Access | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Public | Create a student account. Returns `{ token, user }`. |
| `POST` | `/auth/login` | Public | Log in with `{ email, password, role }`. Returns `{ token, user }`. |

### Events

| Method | Route | Access | Description |
|---|---|---|---|
| `GET` | `/events` | Public | All events (includes `organizer` name and `covers` array) |
| `POST` | `/events` | `ORG_ADMIN` | Create a listing (stored as `Pending Request`) |
| `PATCH` | `/events/:id` | `ORG_ADMIN` (own org) | Update or cancel a listing |
| `PATCH` | `/events/:id/moderate` | `LSG_ADMIN` | Approve or remove a listing; writes a `moderation_records` row |

### Moderation

Moderation actions are logged in `moderation_records` with the reviewer's name, action (`Approved`/`Removed`), reason, and timestamp.

## Database Schema

Core tables in `ccis_event_tracker`:

- `organizations` — `id`, `name` (unique), `display_name`
- `profiles` — `id` (UUID), `email` (unique), `full_name`, `role` (`STUDENT`/`ORG_ADMIN`/`LSG_ADMIN`), `student_number`, `program`, `organization_id`, `password_hash`
- `events` — `id`, `title`, `subtitle`, `category`, `organizer_id`, `status`, `event_date`, `start_time`, `end_time`, `venue`, `description`, `notes`, `cancel_note`, `submitted_at`, `contact_person`, `contact_role`, `contact_email`, `last_updated_at`, `created_by`
- `event_covers` — `id`, `event_id`, `position`, `description`
- `moderation_records` — `id`, `event_id`, `event_title`, `reviewer_id`, `reviewer_name`, `action`, `reason`, `reviewed_at`
- `saved_events` — `profile_id`, `event_id`, `saved_at`

Status values are constrained to: `Active`, `Cancelled`, `Pending Request`, `Removed`, `Finished`.

## Deployment

The app is deployed as **two Vercel projects** sharing one GitHub repository, with **Neon** as the production Postgres.

### Backend project

1. Vercel → New Project → import this repo
2. **Root Directory**: `server/`
3. Environment variables (Production):
   - `DATABASE_URL` — Neon pooled connection string
   - `JWT_SECRET`
   - `CLIENT_ORIGIN` — the frontend's production URL, e.g. `https://ccis-event-tracker.vercel.app` (exact origin, no trailing slash, no `/api`)
4. Deploy

### Frontend project

1. Vercel → New Project → import the same repo
2. **Root Directory**: repo root
3. Environment variables (Production):
   - `VITE_API_URL` — e.g. `https://server-mu-six-77.vercel.app/api`
4. Deploy

> **Note:** `VITE_*` variables are inlined at build time. If you change `VITE_API_URL`, you must redeploy the frontend for it to take effect. Similarly, backend environment variables only apply to **new** deployments — redeploy the backend after changing them.

### Database (Neon)

Import a local dump into the Neon branch, then point `DATABASE_URL` at it:

```bash
# 1. Plain-text dump (no owner/privileges, so it imports cleanly as neondb_owner)
pg_dump -U postgres -d ccis_event_tracker --format=plain --no-owner --no-privileges -f ccis_plain.sql

# 2. Import into Neon with the direct (unpooled) connection string
psql "postgresql://neondb_owner:...@ep-....neon.tech/neondb?sslmode=require" -f ccis_plain.sql
```

Then re-run `seed-admins.js` against the Neon connection string if you need fresh admin accounts.

## Status Labels

| Label | Shown to | Meaning |
|---|---|---|
| `Pending Request` | LSG Admin, org admin | Submitted, awaiting moderation |
| `Active` | Students, everyone | Approved and visible in the public feed |
| `Cancelled` | Students, everyone | Withdrawn by the organizer; still visible with a cancel note |
| `Removed` | LSG Admin only | Taken down during moderation (archived) |
| `Finished` | LSG Admin only | Past event kept for record |

In the LSG "All Listings" view, `Active` is displayed as **Ongoing**. In org/LSG views, `Pending Request` is displayed as **Pending review** — both refer to the same stored status.

## Security Notes

- Passwords are stored as **bcrypt hashes** (cost 10) with per-user salts. Plain passwords are never persisted.
- Authentication uses **JWT** (HS256, 24h expiry) signed with `JWT_SECRET`. The payload carries `id`, `role`, and `orgId`.
- The frontend attaches the token as `Authorization: Bearer <token>` on every API request; `requireAuth` and `requireRole` enforce access on the backend.
- Tokens live in `localStorage` (fine for a course project; for production-grade auth consider httpOnly cookies).
- `password_hash` is never returned to the client (deleted before the login response, excluded from the register `RETURNING` list).

## Known Limitations / Future Work

- **Saved events are session-only.** Bookmarks live in React state (`savedIds`); the `saved_events` table exists but has no read/write endpoints yet.
- **Org cancellation is local-only.** `handleCancelOrgEvent` doesn't call `PATCH /api/events/:id`, so cancellations don't persist across reloads.
- **Editing an event creates a duplicate.** `handleSubmitOrgEvent` always `POST`s; it should `PATCH /api/events/:id` when editing.
- **Moderation history isn't fetched from the DB.** No `GET` endpoint exists for `moderation_records`; the list starts from mock records and is lost on reload.
- **Calendar is fixed to October 2026.** Month navigation arrows are not wired.
- **Event date filters in Discover are not applied** (From/To are stored in state but unused).
- **No automated tests.** oxlint is the only static check.

## Team

CSC106 — Caraga State University, College of Computing and Information Sciences.











