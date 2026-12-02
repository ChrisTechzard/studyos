# Admin Console Design

Status: approved in conversation on 2026-12-02

## Intent

StudyOS is a student-facing product, but it needs a small internal console for
operations: support lookups, group moderation, and content changes without a
deploy. This is not a second product surface and not a CMS.

## Goals

- Let a small allowlist of operators inspect users and groups.
- Let operators archive and restore abusive or abandoned groups with an audit trail.
- Move study-music and motivation-ticker content into database tables so it can be managed without code changes.
- Keep the student app, bottom navigation, and ticker visually unchanged.
- Deny non-operators with a 404 rather than revealing that `/admin` exists.

## Non-goals

- Billing, plans, or analytics suites.
- Impersonating users or reading passwords.
- Hard-deleting user data.
- A general-purpose CMS or media uploads.
- Changing the student-facing visual design.

## Approaches considered

1. **Use Supabase Studio only.** Zero code, but every operation needs SQL knowledge and there is no audit trail for content edits. Rejected for routine content changes.
2. **Full admin product with roles, permissions, and CRUD for every table.** Too much surface area and risk for the current stage. Rejected.
3. **Small allowlisted operations console plus DB-backed content.** Chosen. It covers support, moderation, and content with a tight security boundary.

## Design

### Access

- `/admin` lives outside the `(app)` route group, so it does not render the student bottom navigation, ticker, or music player.
- Operators are configured with `STUDYOS_ADMIN_USER_IDS` and/or `STUDYOS_ADMIN_EMAILS` (comma-separated).
- The admin layout checks the session and calls `notFound()` for authenticated non-operators. Unauthenticated users are redirected to `/login`.
- Every server action re-checks the allowlist. Route protection alone is not trusted.
- A Profile-page link to `/admin` appears only for operators.

### Surfaces

- **Overview:** user/task/session/group counts, archived-group count, and recent audit entries.
- **Users:** search by email, display name, or user id; read-only counts of tasks, sessions, and groups.
- **Groups:** search by name, handle, owner email, or group id; member counts and archive status.
- **Group detail:** members with emails and roles, plus archive/restore.
- **Content:** music-track list with activate/deactivate and add; motivation-message list with activate/deactivate and add.

### Data

Migration `0004_admin_console.sql`:

- `groups.archived_at timestamptz` (nullable, indexed).
- `motivation_messages` (id, message, sort_order, active, created_at).
- `music_tracks` (id, title, artist, src, mood, sort_order, active, created_at).
- `admin_audit_log` (id, actor_id, action, target_type, target_id, detail, created_at).

The migration seeds the current six messages and thirty tracks only when each
table is empty. All statements are additive; no existing rows are rewritten.

### Behavior

- Archived groups disappear from student group lists, detail pages, and invite-code joins.
- Archive/restore writes an audit row in the same SQL statement.
- The public app reads active content from the database; if the tables are missing or empty, it falls back to the built-in library and messages.
- Music preferences move to version 4 and store a stable `trackId` instead of an array index. Version-3 preferences migrate from their saved index once.
- Content changes revalidate the admin pages, `/`, and `/settings`.

### Security

- The admin database access uses the existing server-side pool; the browser never receives a service-role key.
- New tables grant no privileges to `anon` or `authenticated`. Only the server pool reads them.
- Admin queries are parameterized and validate ids, search text, and content input with Zod.
- Audit entries record the operator, action, target, and a small JSON detail; no credentials or full user records.
- Non-operators receive the same 404 as a missing route.

## Verification

- Unit tests for the allowlist, admin service validation, moderation, and content fallback.
- Gated integration tests against live Postgres for search, archive/restore, audit, and content.
- Browser tests for non-operator 404 and, when admin credentials are supplied, the overview/groups/content pages.
- Existing study, groups, settings, music, lint, typecheck, and build checks stay green.
