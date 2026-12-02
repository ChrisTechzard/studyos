# ADR 0006: Allowlisted Admin Console and Managed Content

- **Status**: Accepted
- **Date**: 2026-12-02
- **Deciders**: StudyOS founder + engineering copilot

## Context

StudyOS needs a small internal surface for support lookups, group moderation, and
content changes without a deploy. A general admin product with roles, billing,
impersonation, and full table CRUD would add too much attack surface for the
current stage. At the same time, study-music and motivation content should not
require a code change for every edit.

## Decision

- **Allowlist access, no new role table**: operators are configured with
  `STUDYOS_ADMIN_USER_IDS` and/or `STUDYOS_ADMIN_EMAILS` (comma-separated,
  trimmed, emails case-insensitive). An empty allowlist grants nobody.
- **Separate route group**: `/admin` lives outside `(app)` so it has its own
  shell without the student bottom navigation, motivation ticker, or music
  player. The admin layout redirects unauthenticated visitors to `/login` and
  returns `notFound()` (404) for authenticated non-operators.
- **Re-check every action**: admin server actions call `getAdminUser()` and
  return a 404 if the actor is not allowlisted. Route protection alone is not
  trusted.
- **Soft moderation**: groups gain a nullable `archived_at`. Archive and restore
  update that column and write an `admin_audit_log` row in the same SQL
  statement. Student queries, detail pages, and invite-code joins ignore
  archived groups. No user data is hard-deleted.
- **Managed content with fallback**: `music_tracks` and `motivation_messages`
  store published content. The public app reads active rows and falls back to
  the built-in library and messages when tables are empty or unavailable, so a
  missing migration cannot break the student shell.
- **Stable music preference**: local music preferences move to version 4 and
  store `trackId` instead of an array index. Version-3 `trackIndex` values
  migrate once, preserving volume and enabled state.
- **Server-only data access**: new tables are read and written through the
  existing server pool. They grant no privileges to `anon`, `authenticated`, or
  `public`. Browsers never receive a service-role key or database credentials.
- **Additive migration**: `0004_admin_console.sql` adds the archive column,
  three tables, indexes, and seeds content only when each table is empty.

## Consequences

### Positive

- Support and moderation work without SQL knowledge or a deploy.
- Content edits are auditable and reversible.
- The security boundary is one allowlist check plus parameterized server-side
  SQL, with a 404 that does not reveal the admin route.
- Student-facing design and navigation stay unchanged.

### Negative / Risks

- Allowlist membership is deployment configuration, not a database-managed role
  model. Changing operators requires an environment update and restart.
- Operators share one capability level; there is no fine-grained permission
  split yet.
- Audit rows record a small JSON detail, not a full before/after snapshot.
- Managed content URLs are validated but not uploaded or moderated
  automatically.

## Compliance

- Admin pages and actions must re-check the allowlist server-side.
- Non-operators must receive a 404, not a permission-denied page.
- New content tables must not be granted to browser roles.
- Archive/restore must be soft and must write an audit row.
- Typecheck, lint, unit tests, gated integration tests, browser tests, and a
  production build must pass before merge.
