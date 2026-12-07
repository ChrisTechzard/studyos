# Security Notes

## 2026-12-07 verification (actual DB)

### Environment / DB connection (confirmed)
- DB host: Supabase pooler (`aws-1-eu-central-1.pooler.supabase.com`, port 5432, db `postgres`) — configured project ref present in env (not printed).
- Connection role: `postgres` (session_user postgres), `is_superuser=off`, `rolsuper=false`, **`rolbypassrls=true`**.
- Table owner for public tables: `postgres`.
- SSL required with configured CA.
- **Implication:** RLS is enabled on tables but is NOT enforced for the app's current `pg` pool connection because the role has `BYPASSRLS`. Tenant isolation / ownership must therefore be enforced by server-side code and query scoping. RLS remains defense-in-depth for non-bypass roles (authenticated/anon Supabase clients).

### Migration 0005 (verified present)
- Tables exist: `institutions`, `institution_memberships`, `institution_audit_log` (all RLS enabled).
- Profile columns added: `active_institution_id` (nullable FK to institutions), `account_type` default `student`.
- FKs: memberships -> institutions/profiles; audit_log -> institutions; profiles.active_institution_id -> institutions.
- Indexes/unique constraints present (slug unique, membership unique institution_id+user_id, status/lookup indexes).
- Grants: anon/public no table privileges; authenticated has SELECT on institutions and institution_memberships only; no authenticated write privileges on institution tables; no grants on institution_audit_log to anon/authenticated/public.
- Existing data intact after migration: profiles=16, tasks=17, study_sessions=13, groups=17, admin_audit_log=2, music_tracks=30, motivation_messages=6. New institution tables empty before demo seed.

### RLS policy fixes applied (migrations 0006, 0007)
- **0006 (applied):** fixed infinite recursion in `institution_memberships_read_inst_admin` by replacing self-referential subquery with `public.is_verified_institution_admin()` SECURITY DEFINER (stable, `search_path=public`, execute granted to authenticated only).
- **0007 (applied):** tightened `institutions_read_active` policy to `status='active'` only (removed `is_demo=true` bypass so suspended demo institutions are not exposed).

### Real DB/RLS negative tests (passed)
Executed against real DB with `set local role authenticated` + `request.jwt.claim.sub` (transaction-rolled-back where needed):
- authenticated cannot insert/update/delete institutions (42501 / no rows).
- authenticated can select only active institutions; cannot fetch pending/non-demo institution by direct ID.
- authenticated cannot insert institution_memberships (42501).
- authenticated cannot escalate/update memberships (42501).
- authenticated cannot read institution_audit_log (42501).
- authenticated user cannot read other user's tasks, study_sessions, or group_members (rowCount=0).
- cross-institution/user membership read isolation: authenticated sees only own memberships (no other-user rows).

### Real service authorization tests (passed)
Executed against real DB using real `InstitutionService`:
- non-platform-admin cannot listAllInstitutions/createInstitution/setInstitutionStatus/assignInstitutionAdmin (`INSTITUTION_FORBIDDEN`).
- joinInstitution rejects non-existent institution (`INSTITUTION_NOT_FOUND`).
- updateAcademicProfile rejects when membership does not exist for user (`INSTITUTION_FORBIDDEN`).
- joinInstitution rejects suspended institution (`INSTITUTION_NOT_FOUND`).
- suspended institution not listed as active.
- active demo institutions listed.

### Controls in app code
- Platform admin gated by env allowlist (`STUDYOS_ADMIN_USER_IDS`/`STUDYOS_ADMIN_EMAILS`), re-checked server-side.
- Institution privileged mutations require platform admin in service.
- Institution join rejects non-active institutions; membership upsert keeps privileged roles.
- Profile/institution context reads scoped by user id.
- Admin/institution audit logs written server-side.

### Open gaps / risks
- App DB role has BYPASSRLS; RLS is not the effective runtime boundary for the pg pool. Must keep server-side scoping/tests.
- No authenticated browser E2E with real login credentials performed in this run.
- No institution-admin scoped console yet (platform admin only manages institutions).
- Membership verification workflow (approve/reject/suspend membership) not implemented.
- No rate limiting / security headers audit beyond Next defaults.
- Demo institutions exist in configured DB (clearly marked `is_demo=true`); remove only with approval.
