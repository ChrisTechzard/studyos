# Feature Matrix

Status labels: NOT STARTED | IN PROGRESS | IMPLEMENTED | VERIFIED | BLOCKED | DEFERRED

| Requirement | Status | Evidence / Files | Notes |
|---|---|---|---|
| Existing study tasks/sessions | IMPLEMENTED | `src/modules/study/*`, migrations 0001 | Regression suite passes; not re-E2E'd with auth this run |
| Auth (Supabase) + protected routes | VERIFIED (partial) | `src/lib/auth/*`, `src/proxy.ts`, runtime smoke | Login renders; protected routes redirect unauthenticated; no credentialed E2E |
| Groups + memberships + invites | IMPLEMENTED | `src/modules/groups/*`, migration 0003 | Real data; RLS present |
| Platform admin console | IMPLEMENTED | `src/app/admin/*`, `src/modules/admin/*` | Env-allowlist operator only |
| Admin audit log | IMPLEMENTED | `public.admin_audit_log`, admin actions | Platform admin actions logged |
| Multi-institution data model | VERIFIED (foundation) | migration 0005 + DB inspection | Tables/FKs/indexes present |
| Tenant isolation (institutions/memberships) | VERIFIED (foundation, limited) | DB RLS tests 14/14 + service tests 10/10 | RLS not enforced for BYPASSRLS app role; server-side checks verified; more workflows needed |
| RBAC matrix (platform/institution/moderator/student) | IN PROGRESS | institution module service checks | Platform admin enforced; institution admin/moderator scoped checks in service; student verification flow basic |
| Institution registration/approval/status | VERIFIED (basic) | `/admin/institutions`, service tests | Platform admin create/status; no public registration flow |
| Institution admin console | IMPLEMENTED (basic) | `/institution`, membership actions | Scoped to verified institution admin/moderator; needs more tests/UI |
| Membership verification workflow | IMPLEMENTED (basic) | service + /institution actions | Platform/inst-admin guarded; needs repo integration tests |
| Student onboarding + institution selection | IMPLEMENTED | `/onboarding`, actions | Needs credentialed browser E2E |
| Independent learner flow | IMPLEMENTED | onboarding action sets account_type independent | Needs credentialed browser E2E |
| Institution personalization/config | IN PROGRESS | topbar shows active institution | Branding/config editor not built |
| Academic structures (faculty/dept/program/course) | NOT STARTED | - |  |
| Announcements/events/calendars/resources | NOT STARTED | - |  |
| Communities/moderation beyond groups | NOT STARTED | - |  |
| AI assistant (real) | BLOCKED | `src/app/(app)/ai/page.tsx` placeholder | No configured provider/credentials |
| Deployment live URL | BLOCKED | - | Needs approval + hosting credentials |
