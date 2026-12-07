# Project State

## Current milestone
Phase 1 foundation verified at DB/service level: multi-tenancy migration applied, RLS recursion/suspension bugs fixed, tenant-isolation negative tests passing. Next: implement membership verification + institution admin appointment flows + scoped institution console.

## Baseline (2026-12-07)
- Stack: Next.js 16.4.6 (App Router), React 19, TypeScript strict, Tailwind 4, Supabase Auth + SSR, Postgres via `pg`, Zod, Vitest, Playwright.
- Existing working modules preserved: auth, study tasks/sessions, groups/memberships, admin console/content, music player.

## Completed this session
- Read full master spec (`docs/PRODUCT_SPEC.md`); confirmed no separate `STUDYOS_EXECUTION_MANDATE.md` (mandate included in spec).
- Created persistent memory docs (AGENTS, plan, state, feature matrix, decisions, security, test evidence, release checklist).
- Nav/perf hardening (uncommitted): request-deduped `getCurrentUser()`; loading skeletons for app/admin.
- Migration 0005 applied (approved): institutions, institution_memberships, profile active_institution_id/account_type, institution_audit_log, RLS/grants.
- Migration 0006 applied (approved): fixed infinite recursion in `institution_memberships_read_inst_admin` via `public.is_verified_institution_admin()` SECURITY DEFINER helper.
- Migration 0007 applied (approved): tightened institution SELECT RLS to `status='active'` only.
- Fixed service/repo bugs: join rejects suspended/non-active institutions; active institution listing excludes suspended.
- Institution module: `src/modules/institution/*` (domain/errors/postgres repo/service/server instance).
- Platform admin institutions UI: `/admin/institutions` + actions + nav link.
- Onboarding: `/onboarding` (select active institution or independent learner) + server actions.
- App shell shows active institution name (safe fallback).
- Demo data created (clearly marked): Demo University A (Test), Demo University B (Test), both active.

## Verification evidence (see docs/TEST_EVIDENCE.md)
- tsc/lint/vitest/build PASS.
- Real DB inspection confirms migration objects and intact existing data.
- Real DB RLS/tenant-isolation checks PASS 14/14.
- Real service authz checks PASS 10/10.
- Runtime smoke: login 200; protected routes redirect unauthenticated.

## Work in progress / next
- Membership verification/management flows (platform/institution admin).
- Institution admin appointment UI + scoped `/institution` console.
- Academic structure (faculty/department/programme/levels/courses).
- Complete onboarding academic profile capture.
- Tenant-scoped content (announcements/events/resources/communities) with real tests.

## Known blockers / risks
- DB role has BYPASSRLS (postgres) — RLS not enforced for app pg pool; server-side enforcement is the real boundary (must keep tests).
- No authenticated browser E2E run (no credentials in session).
- No production deployment/DB push/paid services (approval required).
- No real institution data/SSO.

## Current Git status
- Branch `main` synced with origin; local uncommitted changes present (foundation slice + docs + migrations).

## Exact next implementation action
Add institution admin assignment + membership verification actions/UI (platform admin can assign institution admin; institution admin can verify/reject/suspend student memberships), then create scoped `/institution` console route with server-side role checks and real negative tests.
