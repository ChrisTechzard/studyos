# Test Evidence

## 2026-12-07 Baseline (earlier in session)
- `npm run typecheck` - PASS (after music fix)
- `npm run lint` - PASS
- `npm test -- --run` - PASS (51/51)
- Music playback repro/fix verified via Playwright audio element state locally.

## 2026-12-07 (after multi-tenancy foundation slice)
- `npx tsc --noEmit` PASS
- `npm run lint` PASS
- `npx vitest run` PASS (11 files, 51 tests)

## 2026-12-07 (migration 0005 verification + DB inspection)
- Migration applied (user-approved): `migration 0005 applied`.
- DB inspection (real DB, read-only queries): confirmed tables/columns/FKs/indexes/policies/grants exist for institutions, institution_memberships, institution_audit_log; profiles has active_institution_id/account_type; existing data counts intact (profiles=16, tasks=17, study_sessions=13, groups=17, admin_audit_log=2, music_tracks=30, motivation_messages=6).
- Effective DB role: postgres, rolsuper=false, **rolbypassrls=true** (RLS not enforced for app pg pool connection) — documented in SECURITY.md.

## 2026-12-07 (post-fix verification)
- `npx tsc --noEmit` PASS
- `npm run lint` PASS
- `npx vitest run` PASS (11 files, 51 tests)
- `npm run build` PASS (includes `/admin/institutions`, `/onboarding` routes).

## 2026-12-07 (real DB RLS/tenant isolation tests)
- Scripted real-DB checks (`/tmp/opencode/verify_tenancy.mjs`) PASS 14/14 after fixes:
  - demo institutions exist
  - authenticated cannot insert/update/delete institutions
  - authenticated sees only active institutions; cannot fetch pending/non-demo by direct ID
  - authenticated cannot insert/escalate memberships
  - authenticated cannot read institution_audit_log
  - user cannot read other user's tasks/study_sessions/group_members
  - cross-user membership isolation (no other user's membership rows)
  - suspension status update verified (rolled back)

## 2026-12-07 (real service authorization tests)
- TSX real-service checks against real DB PASS 10/10:
  - non-platform-admin blocked from list/create/set status/assign admin
  - join rejects non-existent institution
  - updateAcademicProfile rejects missing/unauthorized membership
  - join rejects suspended institution
  - suspended institution not listed
  - active demo institutions listed

## 2026-12-07 (runtime smoke)
- Dev server started on localhost:3000.
- HTTP smoke: `/` 307, `/login` 200, `/onboarding` 307, `/admin` 307, `/admin/institutions` 307 (unauthenticated redirects as expected).
- `/login` HTML contains Sign in / Create account / email / password.

## Not verified
- Authenticated browser E2E for login/dashboard/admin/onboarding persistence (no credentials provided).
- Integration test suite (`RUN_INTEGRATION_TESTS=true`) not run.
- Playwright e2e suite not run.
- Real membership verification workflow (not implemented).

## 2026-12-07 (institution admin/membership slice)
- `npx tsc --noEmit` PASS
- `npm run lint` PASS
- `npx vitest run` PASS (11 files, 51 tests)
- `npm run build` PASS (includes `/institution`).
- Runtime smoke after build not rerun (dev server stopped by build); route compile verified by build.
