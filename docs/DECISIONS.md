# Decisions

## 2026-12-07 Baseline audit
- Stack confirmed: Next.js 16 App Router, TypeScript, Supabase Auth/SSR, Postgres via `pg`, Zod, Vitest, Playwright.
- No `STUDYOS_EXECUTION_MANDATE.md` file found; master spec contains V2 execution mandate - treated as authoritative.
- Existing platform admin is env-allowlist based; preserved as platform-operator control.

## 2026-12-07 Execution approach
- Preserve existing modules/data; additive migrations only.
- Implement multi-tenancy as institution-scoped records and server-side RBAC, not separate apps.
- Use safe demo institutions for testing; no fabricated real institutional data.
- Do not integrate AI provider without real configuration; keep honest placeholder.

## 2026-12-07 Migration verification & fixes
- Applied 0005 (approved). Verified objects/data intact.
- Found `institution_memberships_read_inst_admin` self-recursion bug; fixed with migration 0006 using SECURITY DEFINER helper `is_verified_institution_admin()` (search_path fixed).
- Found suspended demo institutions still selectable by `is_demo=true`; fixed in 0007 and service/repo to require `status='active'` for join/list/active-context.
- Confirmed DB role is postgres with BYPASSRLS=true: RLS is defense-in-depth only; server-side query scoping/authorization is the effective boundary for pg pool access.
- Created 2 clearly marked demo institutions (Demo University A/B) for isolation testing.
