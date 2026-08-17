# SkillSwap — Turn Free Time Into New Skills

A full-stack app where people trade skills instead of paying for lessons: list what you can
teach and what you want to learn, get matched with compatible learning partners (with a
transparent compatibility score and explanation), schedule sessions, track progress, and get
help from an AI learning coach — all with safety and privacy controls built in from the start.

- **Backend:** Node.js, Express, TypeScript, Prisma ORM, SQLite (zero-config; swap in
  Postgres/MySQL by changing one env var), JWT cookie auth, Zod validation.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, Zustand. Mobile-first,
  light/dark mode, no external UI kit.

## Project structure

```
skillswap/
  backend/    Express API + Prisma schema/seed
  frontend/   React SPA
```

## Running it locally

You need two terminals — one for the API, one for the web app.

### 1. Backend

```bash
cd skillswap/backend
cp .env.example .env      # defaults work out of the box (SQLite, dev JWT secret)
npm install
npm run prisma:push       # creates prisma/dev.db and applies the schema
npm run seed               # optional but recommended - creates demo accounts + data
npm run dev                 # starts the API on http://localhost:4000
```

### 2. Frontend

```bash
cd skillswap/frontend
cp .env.example .env      # points at http://localhost:4000/api by default
npm install
npm run dev                 # starts the app on http://localhost:5173
```

Open http://localhost:5173. Sign up for a new account (you'll go through onboarding), or log
in with a seeded demo account (see below).

## Environment variables

### Backend (`skillswap/backend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Prisma connection string. Defaults to a local SQLite file (`file:./dev.db`) — no database server needed. Point this at a Postgres/MySQL URL for production (also update `provider` in `prisma/schema.prisma`). |
| `JWT_SECRET` | Yes | Secret used to sign session cookies. **Change this before deploying.** |
| `PORT` | No | API port. Defaults to `4000`. |
| `CORS_ORIGIN` | No | Comma-separated list of allowed frontend origins. Defaults to `http://localhost:5173`. |
| `ANTHROPIC_API_KEY` | No | Enables real SkillCoach AI responses via the Anthropic API. **Never commit this.** Leave unset to run SkillCoach in demo/fallback mode (see below). |
| `ANTHROPIC_MODEL` | No | Defaults to `claude-sonnet-4-5`. |

### Frontend (`skillswap/frontend/.env`)

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_API_URL` | No | Base URL of the backend API. Defaults to `http://localhost:4000/api`. |

## Database setup

The Prisma schema (`skillswap/backend/prisma/schema.prisma`) models: `User`, `Skill`,
`UserSkill` (teach/learn with level), `LearningGoal`, `Match`, `LearningSession`,
`SessionNote`, `Conversation`, `Message`, `UserAchievement`, `Report`, `Block`,
`Notification`, `Subscription`, and `AiMessage` (SkillCoach chat history), with
proper foreign keys, unique constraints, and cascading deletes.

SQLite has no native enum type, so enum-like columns (`plan`, `status`, `level`, etc.) are
plain `String` columns validated by Zod at the API boundary — the allowed values are
documented as comments directly in the schema file.

- `npm run prisma:push` — sync the schema to the database (fastest for local dev with SQLite).
- `npm run prisma:migrate` — generate a versioned migration (use this once you move to Postgres/MySQL in a team setting).
- `npm run seed` — populate demo users, skills, a connected match, a conversation, and sessions.

## Demo account instructions

After running `npm run seed`, six demo accounts exist (password for all: `SkillSwap123!`):

| Email | Teaches | Wants to learn |
| --- | --- | --- |
| `demo@skillswap.app` | Video Editing | Spanish |
| `maria@skillswap.app` | Spanish | Video Editing |
| `sam@skillswap.app` | Python, Web Development | Guitar |
| `jordan@skillswap.app` | Guitar | Web Development |
| `priya@skillswap.app` | Baking | Photography |
| `leo@skillswap.app` | Photography | Baking, Spanish |

`demo@skillswap.app` and `maria@skillswap.app` are pre-matched (92%-style compatibility) with
an existing conversation and both a completed and an upcoming session — a good starting point
for exploring Discover, Messages, Planner, and Progress without setting anything up. The login
page also has a "Use demo account" shortcut button that fills these credentials in for you.

## AI setup (SkillCoach)

SkillCoach works out of the box with **no API key** — it runs in a deterministic demo mode
that generates useful (if generic) learning roadmaps, quizzes, and project ideas based on
your skills and goals, and clearly labels itself as demo mode in the UI.

To enable live AI coaching:

1. Get an API key from https://console.anthropic.com.
2. Set `ANTHROPIC_API_KEY` in `skillswap/backend/.env`.
3. Restart the backend.

The key is only ever read from the environment — it is never hard-coded, logged, or sent to
the frontend. If a live API call fails for any reason (bad key, network, rate limit), the
backend automatically falls back to demo mode for that response rather than erroring out.

## What was implemented

Everything in the spec is real and working, not stubbed:

- **Auth:** signup, login, logout, password reset (dev mode logs the reset link server-side —
  see "Limitations" below), change password, profile editing, account deletion (soft-delete +
  anonymization so other users' conversations/sessions aren't broken).
- **Onboarding:** multi-step wizard for teach/learn skills, goals, weekly time budget, and
  preferred learning formats (chat, video call, in-person, shared project).
- **Matching:** a transparent scoring algorithm (`backend/src/services/matching.ts`) that
  weighs reciprocal skill exchange, teacher skill level, shared learning formats, similar time
  budgets, and overlapping goal language — and returns human-readable reasons for every score,
  not just a number.
- **Discover:** searchable/filterable card grid (category, level, format) with live
  compatibility scores.
- **Learning sessions:** create/complete/cancel, one-time or recurring (weekly/biweekly),
  online or in-person, with private per-user notes.
- **Planner:** week-at-a-glance calendar plus upcoming/past session lists.
- **Progress:** streaks, learning hours, sessions completed, and 5 achievement badges, with
  Pro-gated detailed analytics (minutes by skill, minutes by week).
- **SkillCoach:** AI chat with roadmap/quiz/project fallback logic, persisted history, and a
  free-tier daily message cap.
- **Messaging:** conversations, block, report (with reason codes and basic auto-flagging after
  repeated reports), delete conversation (per-user, non-destructive to the other side).
- **Safety:** block/report/moderation status on the data model, stricter defaults for accounts
  marked as minors (in-person meetups force-disabled and hidden from the UI), rate limiting on
  auth and messaging endpoints, discoverability/online-status/privacy toggles.
- **SkillSwap Pro:** real subscription record and gating logic (unlimited SkillCoach, detailed
  analytics) with an upgrade/downgrade flow — no payment processor wired up (see below).

## Limitations caused by missing external services

- **Email:** no email provider is configured, so password-reset links are printed to the
  backend console/logs instead of emailed. Wire up a provider (Postmark, SES, etc.) in
  `backend/src/routes/auth.ts`'s `forgot-password` handler for production use.
- **Payments:** SkillSwap Pro's upgrade/downgrade endpoints update the subscription record
  directly with no real charge — there's no Stripe (or similar) integration since no payment
  credentials were provided. The data model and UI are ready for a real checkout + webhook
  flow to be dropped in.
- **AI:** without `ANTHROPIC_API_KEY`, SkillCoach uses the demo fallback described above
  instead of a live LLM.
- **Video calls:** "Video call" is a session format users can select, but no video/telephony
  provider (Twilio, Daily, etc.) is integrated — sessions are scheduling/tracking only.
