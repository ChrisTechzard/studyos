# StudyOS

> The social operating system for student learning.

StudyOS is a student-centered platform that brings personal study, study groups, planning, collaboration, knowledge search, and AI-assisted learning into one calm academic home.

This repository is in the **ground stage**: foundation scaffold, architecture decisions, authenticated personal-study vertical slice, and initial product shell based on `STUDYOS_Master_Blueprint.pptx`.

## Ground Stage (current)

What is included now:

- **Next.js + TypeScript + Tailwind CSS** app scaffold (App Router, `src/` structure)
- **StudyOS design foundation**: calm academic theme, responsive app shell, navigation
- **Initial route map**: Home, Study, Groups, Search, Calendar, AI, Profile, Settings
- **Personal study slice**: validated task and focus-session domain, server actions, and a data-driven dashboard/study workspace
- **First social loop**: authenticated groups, owner/member roles, invite codes, membership-aware queries, and real Groups pages
- **Settings surface**: System/Light/Dark appearance, study-music controls, and honest Spotify/Apple setup cards
- **Calm background library**: 30 licensed instrumental tracks with Calm Horizon as the default and visible attribution
- **Hardening baseline**: structured redacted logging at auth/action boundaries, gated Postgres integration tests, and a Playwright E2E journey
- **Operations console**: allowlisted `/admin` with user/group lookup, soft archive/restore with an audit trail, and managed music/motivation content
- **Managed content fallback**: database-backed tracks and ticker messages with the built-in library as a safe fallback
- **Runtime contracts & tests**: Zod schemas, injected repository/clock/id ports, and Vitest unit + flow tests
- **Identity & persistence**: Supabase Auth (cookie sessions, protected routes) and an owner-scoped Postgres repository with migrations, RLS, verified TLS, and least-privilege grants
- **Architecture docs**: ADRs and ground-stage plan
- **Public repo baseline**: MIT license, env example, lint/typecheck scripts

What is intentionally **not** implemented yet:

- Profile editing, courses, and academic affiliations beyond email/name
- Real group/chat/realtime features
- AI/RAG integrations
- File uploads/object storage
- Live study rooms/video
- Payments/billing
- Native Spotify/Apple playback (requires developer credentials, OAuth callback, and MusicKit setup)

## Tech Stack (ground stage decision)

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + React + TypeScript | Fast product iteration, strong typing, single full-stack web app |
| Styling | Tailwind CSS v4 | Rapid, consistent UI implementation with tokenized theme |
| Icons | Lucide React | Clean, accessible SVG icon set |
| Validation | Zod | Runtime validation of commands, entities, environment, and service output |
| Auth | Supabase Auth + `@supabase/ssr` | Managed identity with verified cookie sessions |
| Data | PostgreSQL via `pg` | System of record with parameterized, owner-scoped SQL and RLS |
| Testing | Vitest + Playwright | Unit/flow tests for domain rules and a real-browser journey across core routes |
| Quality | ESLint + TypeScript typecheck | Baseline code quality and safety |
| Architecture | Modular monolith (single app) | Simple now; clear domain boundaries for future extraction |

Planned next integrations (per blueprint): managed realtime, object storage (R2/S3-compatible), pgvector + AI provider abstraction/RAG, and LiveKit for live rooms.

## Project Structure

```text
.
├── certs/                     # Supabase root CA for verified Postgres TLS
├── database/migrations/       # Postgres schema, indexes, RLS policies, grants (study + groups)
├── docs/
│   ├── architecture/adr/      # Architecture Decision Records
│   └── product/               # Product/ground-stage planning docs
├── e2e/                       # Playwright browser journey
├── src/
│   ├── app/(app)/             # Authenticated routes inside the app shell
│   ├── app/login/             # Public sign-in / sign-up
│   ├── app/admin/             # Allowlisted operations console (separate shell)
│   ├── components/            # UI, layout, settings, music, study, groups, admin, and auth components
│   ├── lib/                   # Env validation, auth/session/admin, Supabase, theme, content, music, observability
│   ├── proxy.ts               # Session refresh + route protection
│   └── modules/               # Domain modules (study, groups, content, admin)
├── playwright.config.ts       # Browser E2E configuration
├── STUDYOS_Master_Blueprint.pptx
├── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Install and run

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and add:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
DATABASE_URL=...        # Supabase Session pooler URL (IPv4); [YOUR-PASSWORD] may remain
DATABASE_PASSWORD=...   # Raw database password; do not URL-encode it here
DATABASE_SSL=require
```

Download the Supabase root CA from **Database → Settings → SSL Configuration** and save it as `certs/prod-ca-2021.crt`. Then apply `database/migrations/0001_initial.sql`, `database/migrations/0002_least_privilege_grants.sql`, `database/migrations/0003_groups.sql`, and `database/migrations/0004_admin_console.sql`.

To enable the admin console, add one or both allowlists to `.env.local` and restart the server:

```env
STUDYOS_ADMIN_USER_IDS=your-supabase-user-id
# or
STUDYOS_ADMIN_EMAILS=operator@example.com
```

An empty allowlist grants nobody. The Profile page shows an **Admin console** link only for allowlisted accounts.

Use the **Session pooler** connection string, not the direct connection, on IPv4-only networks. The sign-in page renders setup instructions until the Supabase values exist.

Open [http://localhost:3000](http://localhost:3000).

### Quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

### Additional tests

```bash
# Real Postgres/Supabase flow (gated)
RUN_INTEGRATION_TESTS=1 \
STUDYOS_INTEGRATION_OWNER_ID=... \
STUDYOS_INTEGRATION_JOINER_ID=... \
STUDYOS_INTEGRATION_OUTSIDER_ID=... \
npm run test:integration

# Browser journey (start `npm run dev` first; uses localhost:3000)
STUDYOS_E2E_BASE_URL=http://localhost:3000 \
STUDYOS_E2E_OWNER_EMAIL=... \
STUDYOS_E2E_OWNER_PASSWORD=... \
STUDYOS_E2E_JOINER_EMAIL=... \
STUDYOS_E2E_JOINER_PASSWORD=... \
STUDYOS_E2E_ADMIN_EMAIL=... \
STUDYOS_E2E_ADMIN_PASSWORD=... \
npm run test:e2e
```

The E2E suite covers the unauthenticated redirect, sign-in, task creation/completion, a focus session, Settings theme persistence, saved music-preference hydration, default-track playback, group create/join, and admin access. The admin checks require a server started with `STUDYOS_ADMIN_USER_IDS` or `STUDYOS_ADMIN_EMAILS`; the non-operator check expects the joiner to be outside that allowlist. Without the `STUDYOS_E2E_*` credentials, only the unauthenticated redirect runs and the credentialed tests are skipped. The music check loads the default track from Pixabay, so it needs network access.

The built-in library is curated from licensed instrumental catalogs for slow, soft study sessions; it has not been individually human-auditioned. Any specific track can be swapped without changing player behavior. Full Spotify/Apple Music playback remains a setup item, not a working feature.

## Documentation

- [Ground Stage Plan](./docs/product/ground-stage.md)
- [ADR 0001 - Initial Foundation](./docs/architecture/adr/0001-initial-foundation.md)
- [ADR 0002 - Personal Study Domain Slice](./docs/architecture/adr/0002-personal-study-domain-slice.md)
- [ADR 0003 - Auth and Postgres Adapter](./docs/architecture/adr/0003-auth-and-postgres-adapter.md)
- [ADR 0004 - Groups and Membership](./docs/architecture/adr/0004-groups-and-membership.md)
- [ADR 0005 - Observability Baseline](./docs/architecture/adr/0005-observability-baseline.md)
- [ADR 0006 - Admin Console](./docs/architecture/adr/0006-admin-console.md)
- [Admin Console Design](./docs/product/admin-console-design.md)
- [Master Blueprint](./STUDYOS_Master_Blueprint.pptx)

## Roadmap Direction

The blueprint defines a phased release path:

1. **0.1 Foundation** - auth, profile, DB, design system *(sign-in, protected routes, and study schema implemented)*
2. **0.2 Personal** - dashboard, tasks, timetable
3. **0.3 Groups** - create/join, roles, discussions *(create/join and roles implemented; discussions planned)*
4. **0.4 Realtime** - chat + notifications
5. **0.5 AI** - tutor + basic planner
6. **0.6 Knowledge** - upload + RAG + citations
7. **0.7 Live** - study rooms + sessions
8. **1.0 Pilot** - polish + safety + analytics

## License

[MIT](./LICENSE)
