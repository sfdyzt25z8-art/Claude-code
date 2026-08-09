# Reality Quest 🎮

Reality Quest turns real-life tasks into an adventure game. Create quests out of everyday
goals — school, fitness, creativity, organization, and more — complete them for real, and
earn XP, coins, levels, achievements, and streaks. Customize a cartoon adventurer, unlock a
whole fantasy Adventure Map, and spend coins in a virtual shop — all in a mobile-first,
game-styled interface.

Everything runs client-side: progress is stored locally in your browser (`localStorage`),
so the app works immediately after install with **no account, no backend, and no API keys
required**.

## Features

- **Onboarding** — logo intro, concept walkthrough, username, character creation, favorite
  quest categories, and 3 auto-generated starter quests. Every step but the username is
  skippable.
- **Dashboard** — character preview, level, XP bar, coins, streak, today's quests, daily XP
  earned, quick "Create Quest" button, recent achievements, and quick links to the Shop,
  Mini-Games, and Friends.
- **Quests** — create quests with a name, description, difficulty (Easy/Medium/Hard/Epic),
  category, deadline, and XP reward. Completing one plays a celebration animation and grants
  XP + coins, updates your level and streak, and checks for new achievements.
- **Quest Master (AI)** — describe a goal like "I need to study science today" and get a
  handful of safe, realistic quests back. Uses a real AI provider if `VITE_AI_API_KEY` is
  set, otherwise falls back to a local template generator — either way, every quest is
  screened by a safety filter that blocks dangerous, illegal, or unhealthy suggestions.
- **Adventure Map** — six areas (Starter Village, Crystal Forest, Desert Kingdom, Frozen
  Mountains, Sky Islands, Ancient Castle), each with lore, locations, NPCs, and collectibles.
  Areas unlock automatically as your total XP crosses each area's threshold.
- **Character & Inventory** — customize hair, outfit, shoes, accessories, backpack, skin
  tone, and colors on a fully layered SVG avatar. Cosmetics unlock via coins or achievements;
  equip them from your Inventory.
- **Shop** — spend coins earned from quests on cosmetics. No real-money mechanics anywhere.
- **Achievements** — ten achievements (First Quest, 10/50 Quests, Level 5/10, 7/30-Day
  Streak, Explorer, Master Adventurer, etc.) with visible progress toward locked ones.
- **Streaks** — tracks consecutive days with at least one completed quest. Missing a day
  simply resets the streak to 1 on your next completion — no harsh penalties.
- **Mini-Games** — Memory Quest (card matching), Treasure Hunt (dig for small rewards), and
  Quick Quiz (answer for XP). All rewards are small and purely virtual.
- **Friends & Leaderboard** — add local friends and compare levels/XP. No personal data
  leaves your device; this is a local-only layer designed to be swapped for a real backend
  later.
- **Notifications** — an in-app notification center for daily quest reminders, area unlocks,
  achievement unlocks, level-ups, and new shop items — no push spam, no manipulative nudges.
- **Authentication** — Guest mode (instant, no signup), or a local email/password account
  (passwords are hashed with `SubtleCrypto`, never stored in plain text). Google sign-in is
  wired up in the UI but requires real OAuth credentials this build doesn't have; the
  interfaces in `useAuthStore` are shaped so a real backend (including Apple sign-in) can be
  dropped in later without touching the rest of the app.

The interface is fully responsive — phones, tablets, and desktop — with a 5-tab bottom
navigation (Home, Quests, Map, Inventory, Profile) and everything else reachable from the
screen it belongs to.

## Getting started

### Prerequisites

- Node.js 18.18+ (Node 22 recommended)
- npm

### Install

```bash
cd reality-quest
npm install
```

### Run in development

```bash
npm run dev
```

Starts the Vite dev server (default: http://localhost:5173).

### Build for production

```bash
npm run build
```

Type-checks with `tsc -b` and builds an optimized bundle to `dist/`.

### Other scripts

```bash
npm run typecheck   # tsc -b --noEmit
npm run lint         # oxlint
npm run preview      # preview the production build
```

## Optional: connecting a real AI provider

Quest Master works out of the box with zero configuration. To connect a real AI provider
(Anthropic Claude by default) for richer quest generation:

```bash
cp .env.example .env
```

Then set `VITE_AI_API_KEY` (and optionally `VITE_AI_MODEL`) in `.env` and restart the dev
server. Without a key, Quest Master silently uses its local template generator — the app
never breaks or shows an error because of a missing key.

Note: calling the Anthropic API directly from the browser means the key ships to the client.
That's fine for local experimentation, but for a real deployment, proxy the request through
your own backend so the key is never exposed.

## Architecture

- **React 19 + TypeScript + Vite + Tailwind CSS v4** — same stack as this repo's other apps.
- **Zustand** (`src/store/`) for state, with `persist` middleware backed by `localStorage`:
  - `useGameStore` — the game's single source of truth: profile, quests, character,
    inventory, achievements, map progress, streaks, notifications, and friends. All XP/coin/
    level/achievement/area-unlock rules live in one shared pipeline (`grantRewards`) used by
    both quest completion and mini-game rewards, so the rules can't drift between the two.
  - `useAuthStore` — local-first auth (guest / hashed email+password).
  - `useCelebrationStore` — a queue of full-screen celebration events (quest complete, level
    up, achievement, area unlock), drained one at a time by `CelebrationHost`.
  - `useToastStore` — lightweight toast notifications.
- **`src/lib/`** — pure logic and data: the leveling curve, quest templates, the AI/fallback
  Quest Master, achievement definitions, the six map areas, the cosmetic catalog, and the
  safety filter.
- **`src/components/`** — organized by feature (`quests/`, `map/`, `character/`, `shop/`,
  `minigames/`, `celebrations/`, `profile/`, `layout/`, `ui/`).
- **`src/pages/`** — one file per screen, routed with `react-router-dom` (`HashRouter`, so
  the built app works from a static file server with no server-side routing).

## Demo mode & limitations

- This build has **no real backend** — there's nowhere to run one in this environment.
  Every account, quest, and piece of progress lives in `localStorage` on the current device
  and browser. Clearing site data or switching browsers starts fresh. The auth and game
  stores are deliberately shaped like a real backend's API so a future version can swap in
  Supabase/Firebase/a custom API without restructuring the UI.
- **Google and Apple sign-in** are not functional — they require a real OAuth client and
  backend token exchange. The Google button is present and explains this if clicked; Guest
  mode and local email/password both work fully today.
- **Friends are local mock entries** — adding a friend creates a locally-stored entry with a
  believable level/XP so the leaderboard and social UI are fully exercised; it isn't a real
  multiplayer connection to another person's device. The data model doesn't expose any real
  personal information, by design.
- **Offline support** is inherent rather than a separate sync layer: because there's no
  network dependency for core gameplay, the app already works fully offline. There's no
  "duplicate reward" risk from multi-device sync because there's only one local writer.
