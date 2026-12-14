<div align="center">

# 🎮 GlitchLink

**A social network for gamers — find your squad, share your moments, and play together.**

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)](https://www.prisma.io)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Pusher](https://img.shields.io/badge/Pusher-real--time-300D4F?logo=pusher&logoColor=white)](https://pusher.com)

</div>

> **Heads up:** GlitchLink is a mock/portfolio project. It is a real, working app, but it is not a production-grade social platform.

GlitchLink is a place for gamers to meet, show off their game collection, post about what they are playing, and slide into each other's DMs. It was built to practice full-stack Next.js: server components, server actions, REST route handlers, auth, real-time updates, file uploads, and database design.

---

## ✨ What you can do

| | Feature | Description |
|---|---|---|
| 📝 | **Posts & comments** | Create, edit, and delete posts; comment on them; like them; mention `@users` and use `#hashtags`. |
| 👤 | **Profiles** | Show your avatar, name, game collection, posts, and friends. Edit your info and password. |
| 🤝 | **Friends** | Send, accept, reject, and cancel friend requests. Friends can DM each other from their profile. |
| 💬 | **Real-time messages** | One-to-one conversations with optimistic UI and live delivery via Pusher. |
| 🎮 | **Game collection** | Search the RAWG catalog and add games to your collection. See everyone who owns a game. |
| 🔔 | **Notifications** | Mentions, replies, and friend requests show up in the navbar and on `/notifications`. |
| 🚩 | **Reports & moderation** | Report posts, comments, or users; admins review reports from a separate dashboard. |
| 🛡️ | **Admin panel** | `/admin` shows counts, users, posts, and report details. |

---

## 🧰 Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 15 (App Router, React Server Components) + React 19 |
| Language | TypeScript |
| Styling | Tailwind CSS + shadcn/ui |
| Database | PostgreSQL |
| ORM | Prisma |
| Auth | next-auth (Credentials provider + bcrypt) |
| Real-time | Pusher Channels |
| Uploads | Cloudinary |
| Forms & validation | react-hook-form + Zod |
| Client state | Zustand (conversations) |
| Game data | RAWG API |

---

## 🏗️ How it fits together

```text
Browser
├─ Server Components ──────► src/services/api/* ──► Prisma ──► PostgreSQL
├─ Client Components ──────► /api routes ─────────► src/services/api/*
└─ Server Actions ─────────► src/services/api/*

External services
├─ Pusher        → real-time message delivery
├─ Cloudinary    → avatar uploads
└─ RAWG          → game catalog (proxied through /api/external/videoGames)
```

The idea is simple: **read on the server, mutate through small endpoints**. Server components call the data layer directly, while client components use route handlers or server actions. All database access goes through the Prisma singleton in `src/lib/db.ts`.

### Folder tour

```text
prisma/
  schema.prisma            # data model
  migrations/              # SQL migrations
src/
  app/
    (site)/                # public site + navbar layout
    (dashboard)/           # admin layout + pages
    api/                   # route handlers
  components/              # feature components + ui/ (shadcn)
  services/
    api/                   # Prisma-backed business logic
    auth.ts                # session helpers
    nextAuthConfig.ts      # NextAuth options
    pusherServer.ts        # Pusher trigger helpers
    pusherClient.ts        # Pusher browser helpers
  stores/                  # Zustand stores
  schemas/                 # Zod schemas
  lib/                     # db, pusher clients, utils
```

---

## 🚀 Getting started

### Prerequisites

- **Node.js 22+**
- **pnpm 11+** (pinned via `packageManager`; the repo uses `pnpm-workspace.yaml` to allow Prisma and bcrypt build scripts)
- **PostgreSQL** (local or hosted)
- A [Pusher Channels](https://dashboard.pusher.com) app
- A [Cloudinary](https://cloudinary.com) account with an upload preset named `glitchlink`

> The game search uses a RAWG API key that is currently hardcoded in `src/services/api/videoGamesExternalApi.ts`. See [Known limitations](#-known-limitations).

### Setup

```bash
git clone https://github.com/reibal/glitchlink.git
cd glitchlink

pnpm install
cp .env.example .env
# ...then fill in .env (see the table below)

pnpm prisma migrate dev
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Register an account, then log in.

### Make yourself an admin

1. Register a user.
2. Grab that user's UUID:

   ```sql
   SELECT id, username FROM "User";
   ```

3. Put it in `.env` as `ADMIN_ID`.
4. Restart the dev server and open `/admin`.

Leaving `ADMIN_ID` empty simply locks everyone out of the admin panel.

---

## 🔐 Environment variables

Copy `.env.example` to `.env` and fill these in:

| Variable | Required | What it is |
|---|---|---|
| `DATABASE_URL` | ✅ | PostgreSQL connection string, e.g. `postgresql://user:pass@localhost:5432/glitchlink` |
| `NEXTAUTH_URL` | Production | Public URL of the app (use `http://localhost:3000` locally) |
| `NEXTAUTH_SECRET` | ✅ | Random secret used to sign sessions. Generate one with `openssl rand -base64 32` |
| `ADMIN_ID` | Optional | UUID of the user allowed to access `/admin` |
| `PUSHER_APP_ID` | ✅ | Pusher app ID (server side) |
| `PUSHER_KEY` | ✅ | Pusher key (server side) |
| `PUSHER_SECRET` | ✅ | Pusher secret (server side) |
| `PUSHER_CLUSTER` | ✅ | Pusher cluster, e.g. `eu`, `us2`, `ap1` |
| `NEXT_PUBLIC_PUSHER_KEY` | ✅ | Same key as `PUSHER_KEY`, exposed to the browser |
| `NEXT_PUBLIC_PUSHER_CLUSTER` | ✅ | Same cluster as `PUSHER_CLUSTER`, exposed to the browser |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | ✅ | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | ✅ | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | ✅ | Cloudinary API secret |

> **Never commit `.env`.** It is already ignored; `.env.example` is the safe template.

---

## 📜 Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Run the production build |
| `pnpm lint` | Run ESLint |
| `pnpm tsc` | Type-check without emitting |
| `pnpm check` | Type-check + lint |
| `pnpm prisma migrate dev` | Apply migrations in development |
| `pnpm prisma studio` | Open Prisma Studio |
| `pnpm test:e2e` | Run the Playwright end-to-end suite |
| `pnpm test:e2e:ui` | Run Playwright in UI mode |
| `pnpm test:e2e:report` | Open the last Playwright HTML report |
| `pnpm test:e2e:install` | Install the Chromium browser for Playwright |

---

## 🧪 End-to-end tests

The `e2e/` folder contains Playwright tests for auth, posts, profiles, friendships, messaging, notifications, and games.

Playwright uses its own `.env.e2e` file, not the app's `.env`:

```bash
pnpm test:e2e:install
cp .env.e2e.example .env.e2e
# set E2E_BASE_URL=https://your-preview.vercel.app in .env.e2e
pnpm test:e2e
```

With `E2E_BASE_URL` set, the tests run **from your machine against the remote deployment** — Playwright does not start `pnpm dev`.

To run against a local dev server instead:

```bash
E2E_BASE_URL= pnpm test:e2e
```

(shell env wins over `.env.e2e`; without a URL Playwright starts `pnpm dev` and forces `NEXTAUTH_URL=http://localhost:3000`).

- If the Vercel deployment has **Deployment Protection**, set `VERCEL_AUTOMATION_BYPASS_SECRET` in `.env.e2e`.
- Each test registers a unique `e2e_*` user, so the suite is repeatable — but run it against a **preview/staging database**, not production.
- Tests create posts, comments, messages, reports, and users. Use the cleanup command below.
- Admin-panel tests are intentionally not included yet.

Useful flags:

```bash
pnpm test:e2e --headed          # watch the browser
pnpm test:e2e e2e/posts.spec.ts # run one spec
pnpm test:e2e --grep "messages" # run matching tests
```

### Cleaning up test users

```bash
pnpm db:delete-test-users              # dry run: e2e_ / auth_ / authbad_
pnpm db:delete-test-users --apply      # delete them and their data
pnpm db:delete-test-users debug --apply # custom username prefix
```

The script connects with `DATABASE_URL` from `.env`, prints the database host, and deletes dependent reports, notifications, comments, posts, social links, and conversations before deleting the users.

---

## ☁️ Deployment

The production site is deployed on **Vercel** with a hosted PostgreSQL database.

When deploying:

1. Add all variables from `.env.example` to the Vercel project.
2. Point `DATABASE_URL` at your production database.
3. Run `prisma migrate deploy` against that database (for example as a release step or manually).
4. Set `NEXTAUTH_URL` to the deployed URL.

Remember that `ADMIN_ID` must match a real user in the production database.

---

## ⚠️ Known limitations

- The **RAWG API key is hardcoded** in `src/services/api/videoGamesExternalApi.ts` and should be moved to an environment variable.
- The **admin panel is not actively maintained**.
- There are **no automated unit tests** yet.
- Search results from RAWG are not always precise, so some searches return filler before the game you want.
- Account statuses (`PENDING`, `PAUSED`, `BANNED`, `DELETED`) exist in the schema but are not enforced during login yet.

---

## 💬 Feedback

Got an idea, found a bug, or want to contribute? Open an issue or send a message to **contact@reibal.dev**
