# StudyOS Ground Stage

## Purpose

Establish a clean, buildable foundation for StudyOS before implementing core product features. This stage prioritizes architecture clarity, developer experience, and a credible product shell aligned with the master blueprint.

## Scope Completed

- Initialized public repository baseline (MIT license, README, env example)
- Scaffolded Next.js App Router + TypeScript + Tailwind CSS application
- Implemented responsive app shell and primary navigation
- Created placeholder routes for core product areas: Home, Study, Groups, Search, Calendar, AI, Profile
- Added initial design tokens reflecting the blueprint direction (calm, academic, navy/indigo)
- Documented architectural decisions (ADRs 0001–0006)
- Added basic quality scripts: lint, typecheck, test, build
- Delivered the personal study vertical slice: Zod contracts, repository ports, service rules, typed errors, and Vitest unit + flow tests
- Wired the Home dashboard and Study workspace to the service through server actions
- Added Supabase Auth sign-in/sign-up/sign-out, proxy-protected routes, and verified session-derived ownership
- Added Postgres schema, indexes, RLS policies, and an owner-scoped `StudyRepository` adapter
- Added a least-privilege grants migration (`0002`) that removes Supabase's broad default `anon`/`authenticated` grants
- Verified the full live flow against Supabase: sign-up/sign-in, profile trigger, task creation, focus session, owner scoping, and dashboard persistence
- Wired Postgres to the Supabase Session pooler with CA-verified TLS and a separately supplied raw password
- Delivered the first social loop: groups, owner/member roles, invite-code creation/rotation, membership-aware queries, and a real Groups surface
- Added `0003_groups.sql` with RLS policies, a recursion-safe membership helper, and least-privilege grants
- Extracted shared `Clock`/`IdGenerator`, `QueryExecutor`, and one verified pooler pool for reuse across modules
- Added provider-agnostic structured logging with redaction for auth and study/group server-action failures (ADR 0005)
- Delivered a Settings surface for appearance, study-music controls, and honest Spotify/Apple setup cards
- Added a 30-track licensed calm-music library with Calm Horizon as the default and visible attribution
- Added gated Postgres integration tests for study and groups, plus a Playwright E2E journey for auth, study, settings/music, and group create/join
- Delivered a minimal allowlisted admin console with overview, user/group lookup, group detail, and managed music/motivation content (ADR 0006)
- Added soft group archive/restore with an atomic `admin_audit_log` entry; archived groups disappear from student lists, detail pages, and invite joins
- Moved study-music and ticker content into database tables with static fallback; music preferences now store a stable track id and migrate version-3 indexes once

## Explicit Non-Goals (for this stage)

- No profile editing, courses, or academic affiliations beyond email/name
- No real-time chat/WebSocket infrastructure
- No AI provider calls or RAG pipeline
- No file upload/storage pipeline
- No live video rooms
- No billing/payments
- No native Spotify/Apple playback; the Settings cards document setup requirements only
- No general-purpose CMS, media uploads, billing admin, impersonation, or fine-grained operator roles

## Verification Status (2026-12-02)

- Applied `0004_admin_console.sql` in a transaction. Verified `groups.archived_at` exists, 6 motivation messages and 30 music tracks were seeded, and browser roles (`anon`, `authenticated`, `PUBLIC`) hold no grants on the new content/audit tables.
- Unit tests pass 51/51, including allowlist parsing, content fallback, and admin service validation/moderation.
- Gated integration tests pass 4/4 against live Postgres, including admin search, archive/restore, audit rows, student-side group hiding, and seeded content reads.
- Playwright E2E passes 9/9 with a temporary operator allowlist: unauthenticated redirect, study, settings/music hydration and playback, non-operator `/admin` 404, operator admin surfaces, and group create/join.
- `npm run lint`, `npm run typecheck`, and `npm run build` pass; the production build includes `/admin`, `/admin/users`, `/admin/groups`, `/admin/groups/[id]`, and `/admin/content` as dynamic routes.
- The browser run used a temporary dev-server allowlist; the allowlist is environment-only and grants nobody when empty. The local server was restarted without it afterward.

## Recommended Next Slice (vertical slice)

**Target: group depth and production hardening**

The personal and social loops are authenticated, durable, and now have a baseline hardening layer. The next slice should deepen the social product:

1. **Group discussions/resources** - scoped posts or shared resources with the same domain/service/repository pattern
2. **Membership management** - leave group, ownership transfer, and moderation rules as explicit domain decisions
3. **Hosted observability** - wire the `Logger` port to a real provider with sampling and alerting
4. **CI verification** - run gated integration/E2E suites in a credentialed environment

## Exit Criteria for Ground Stage

- App runs locally and builds cleanly (with or without Supabase env; protected routes redirect to sign-in)
- Lint, typecheck, and unit tests pass in CI
- Core routes/navigation are reachable, private routes require a verified session
- Study rules are covered by deterministic tests and isolated from presentation
- Migration applies cleanly and repository SQL is owner-scoped and tested
- Architecture and next steps are documented

## Verification Status (2026-11-26)

- Applied `0001_initial.sql` and `0002_least_privilege_grants.sql`; schema checks passed for tables, RLS, policies, indexes, grants, trigger, function, and extension.
- Verified live Supabase sign-up/sign-in, profile trigger, own-profile RLS read, task creation, focus session start/end, owner-scoping rejection, task completion, and dashboard stats.
- Verified authenticated HTTP routes: `/` and `/study` returned 200 for a live session, `/login` redirected to `/`, and the live task rendered on the dashboard.
- `npm run typecheck`, `npm run lint`, `npm test -- --run` (21/21), and a clean production build passed.
- Browser UI click-through was not performed; verification used authenticated HTTP requests plus live service/database tests.

## Verification Status (2026-11-27)

- Applied `0003_groups.sql`; schema checks passed for tables, RLS, policies, indexes, constraints, grants, and the recursion-safe membership helper.
- Verified live group flow with three Supabase users: create, non-member denial, join, member listing, owner-only invite rotation, old-code invalidation, and member counts.
- Verified Supabase REST RLS: members read their groups, non-members see none, and `anon` receives no group or membership rows.
- Verified authenticated HTTP routes: `/groups` and a group detail page returned 200, `/groups` redirected unauthenticated requests to `/login`, `/login` redirected authenticated requests to `/`, and live groups rendered in the list and dashboard preview.
- `npm run typecheck`, `npm run lint`, `npm test -- --run` (35/35), and the production build passed.

## Verification Status (2026-12-01)

- Added ADR 0005 and a provider-agnostic structured logger with redaction; auth and study/group server actions log typed failures only.
- Added gated Postgres integration tests (`src/modules/study/study.integration.test.ts`, `src/modules/groups/groups.integration.test.ts`) and a Playwright browser journey (`e2e/study-journey.spec.ts`).
- Added the Settings page, theme persistence, study-music controls, and the 30-track calm library with Calm Horizon as the default.
- `npm run test:e2e` passed 7/7 with credentialed test users; a credential-free run passes the unauthenticated redirect and skips the six credentialed tests. The browser suite includes a regression check that saved music preferences hydrate without a mismatch.
- `npm run typecheck`, `npm run lint`, `npm test -- --run` (38/38), and `npm run build` passed.
- Gated integration tests passed against real Postgres/Supabase (2/2) using the configured smoke users.
- Fresh dev-server smoke checks: authenticated routes returned 200, theme persisted across reload, the default track played and stopped, the 375px layout had no horizontal overflow, and no console/page errors were observed.
