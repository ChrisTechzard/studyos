# StudyOS Agent Instructions (Repo)

## Mission
Transform StudyOS into a secure, multi-institution Student Operating System while preserving existing working functionality and data.

## Read First (session recovery)
1. `docs/PRODUCT_SPEC.md` (authoritative product+execution mandate)
2. `docs/PROJECT_STATE.md` (current state, blockers, next action)
3. `docs/IMPLEMENTATION_PLAN.md`
4. `docs/FEATURE_MATRIX.md`
5. `docs/DECISIONS.md` / `docs/SECURITY.md` / `docs/TEST_EVIDENCE.md`

## Non-negotiables
- Preserve existing users/data/working features; no destructive DB resets.
- Discover stack before changes (Next.js App Router, TS, Supabase Auth/SSR, Postgres via pg, Vitest/Playwright).
- Never expose secrets (.env.local, keys, tokens, passwords, service-role creds).
- Never trust client-supplied identity/role/institution ownership; verify server-side.
- Deny-by-default for protected resources; tenant isolation enforced in DB/server, not only UI.
- No fake integrations/results; mark unverified/blocked honestly.
- Use existing deps where possible; avoid unnecessary paid services.
- Keep app runnable; run relevant tests before claiming done.

## Security boundaries
- Platform admin: env allowlist (`STUDYOS_ADMIN_USER_IDS`/`STUDYOS_ADMIN_EMAILS`) only; never grant via profile/payload.
- Institution admin/moderator: explicit membership/role records scoped to institution.
- Student personal data (tasks/sessions/notes/private history) remains private; institution admins do not get automatic access.
- All privileged actions audited (actor, action, target, institution scope, timestamp, outcome).

## Project conventions
- Domain logic in `src/modules/*` (domain/errors/service/repository/server instance).
- Zod validation at boundaries; typed errors mapped to safe UI messages.
- Server actions/pages re-check auth/authorization.
- SQL migrations in `database/migrations` (additive, versioned).
- Tests: Vitest unit/integration (`*.test.ts`, gated `*.integration.test.ts`), Playwright e2e.

## Verification / workflow
- Before edits: inspect git status and affected code.
- After meaningful changes: run targeted tests/typecheck/lint; record evidence in docs.
- Before commit: review diff for secrets/unrelated files. Commit only with user approval (AGENTS global rule).
- No force-push/history rewrite unless explicitly approved.

## Current known blockers (see PROJECT_STATE.md for detail)
- `STUDYOS_EXECUTION_MANDATE.md` file not present; mandate text is included in master spec.
- No external institution credentials/data; use safe demo/seed data.
- Deployment/push require explicit approval and configured external accounts.
