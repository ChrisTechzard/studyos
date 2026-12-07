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
- Platform admin institutions UI: `/admin/institutions` + create/status/assign-admin actions.
- Scoped institution console: `/institution` (verified institution admin/moderator) with membership verification/suspension actions.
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
- Add real authorization tests for new membership-status service paths (institution admin vs non-admin vs cross-institution) in repo tests.
- Academic structure (faculty/department/programme/levels/courses) schema + UI.
- Complete onboarding academic profile capture and persistence.
- Tenant-scoped content (announcements/events/resources/communities) with real tests.
- Student dashboard integration by institution context.

## Known blockers / risks
- DB role has BYPASSRLS (postgres) — RLS not enforced for app pg pool; server-side enforcement is the real boundary (must keep tests).
- No authenticated browser E2E run (no credentials in session).
- No production deployment/DB push/paid services (approval required).
- No real institution data/SSO.

## Current Git status
- Branch `main` synced with origin; local uncommitted changes present (foundation slice + docs + migrations).

## Exact next implementation action
Add repo-gated integration tests for institution admin/membership verification authorization (cross-institution manager cannot manage other institution, non-manager cannot list/update, platform admin can). Then implement academic structure + onboarding academic profile capture.
