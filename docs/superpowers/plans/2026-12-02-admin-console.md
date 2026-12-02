# Admin Console Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a small allowlisted operations console, group archive/restore with audit, and database-backed study-music and motivation content.

**Architecture:** A new `admin` module owns read models and moderation writes; a new `content` module owns public content reads with static fallback. `/admin` is a separate route group with its own shell and a server-side allowlist guard. Additive migration `0004` stores archive state, content, and audit rows.

**Tech Stack:** Next.js 16 App Router, React 19 server actions, TypeScript, Zod 4, Postgres (`pg`), Vitest, Playwright.

**Spec:** `docs/product/admin-console-design.md`

## Global Constraints

- Keep `src/components/ui/motivation-ticker.tsx` visually identical.
- Do not change `src/components/layout/bottom-nav.tsx` or the student shell layout.
- Never expose a service-role key or database password to the browser.
- Re-check the admin allowlist inside every admin server action.
- Non-operators receive `notFound()` (404), not a redirect to a login or denial page.
- New content tables grant no privileges to `anon` or `authenticated`.
- Existing preferences migrate once; do not silently lose volume or enabled state.
- Do not commit or push without explicit approval.

## File Structure

### Database

- Create `database/migrations/0004_admin_console.sql`: archive column, content tables, audit table, seeds.

### Auth and content

- Create `src/lib/auth/admin.ts`: allowlist parsing and route guard.
- Create `src/lib/content/motivation.ts`: built-in messages.
- Create `src/modules/content/domain.ts`, `postgres-repository.ts`, `service.ts`, `server/instance.ts`.

### Admin domain

- Create `src/modules/admin/domain.ts`, `errors.ts`, `ports.ts`, `validation.ts`, `postgres-repository.ts`, `service.ts`, `server/instance.ts`.

### Admin UI

- Create `src/app/admin/layout.tsx`, `page.tsx`, `actions.ts`.
- Create `src/app/admin/users/page.tsx`, `src/app/admin/groups/page.tsx`, `src/app/admin/groups/[id]/page.tsx`, `src/app/admin/content/page.tsx`.
- Create `src/components/admin/*` shell, nav, search, feedback, moderation, and content forms.
- Modify `src/app/(app)/profile/page.tsx` for the operator link.

### Student app integration

- Modify `src/app/(app)/layout.tsx` / `src/components/layout/app-shell.tsx` to pass published tracks.
- Modify `src/app/(app)/page.tsx` and the ticker to accept messages.
- Modify `src/components/music/background-music-player.tsx` for props and preference v4.
- Modify `src/components/settings/study-music-settings.tsx` and `src/app/(app)/settings/page.tsx` for the live track count.
- Modify groups domain/repository/service for `archivedAt` and archived filtering.

### Tests and docs

- Create `src/lib/auth/admin.test.ts`, `src/modules/content/service.test.ts`, `src/modules/admin/service.test.ts`, `src/modules/admin/admin.integration.test.ts`.
- Modify `src/modules/groups/postgres-repository.test.ts` for the new column and params.
- Extend `e2e/study-journey.spec.ts` for operator/non-operator access.
- Update `.env.example`, `README.md`, `docs/product/ground-stage.md`, and add `docs/architecture/adr/0006-admin-console.md`.

---

### Task 1: Allowlist guard

**Files:** Create `src/lib/auth/admin.ts`, `src/lib/auth/admin.test.ts`.

**Interfaces:**
- Produces: `parseAdminAllowlist(userIdsRaw?: string, emailsRaw?: string): AdminAllowlist`
- Produces: `isAdminUser(user: { id: string; email: string }, allowlist?: AdminAllowlist): boolean`
- Produces: `getAdminUser(): Promise<CurrentUser | null>`
- Produces: `requireAdminPage(): Promise<CurrentUser>` (redirects unauthenticated, 404s non-operators)

- [ ] Write tests that parse comma lists with whitespace/blanks, lowercase emails, match ids exactly, match emails case-insensitively, and reject everyone on an empty allowlist.
- [ ] Run `npm test -- src/lib/auth/admin.test.ts`; expect failure because the module is missing.
- [ ] Implement the module with no environment read at import time.
- [ ] Run the test; expect pass.

### Task 2: Migration and content module

**Files:** Create `database/migrations/0004_admin_console.sql`, `src/lib/content/motivation.ts`, `src/modules/content/*`, `src/modules/content/service.test.ts`.

**Interfaces:**
- Produces: `DEFAULT_MOTIVATION_MESSAGES: readonly string[]`
- Produces: `ContentService.listMusicTracks(): Promise<readonly MusicTrack[]>`
- Produces: `ContentService.listMotivationMessages(): Promise<readonly string[]>`
- Produces: `getContentService(): ContentService`

- [ ] Write tests that return repository content when non-empty, fall back to `STUDY_TRACKS` when empty or throwing, and fall back to default messages.
- [ ] Run the tests; expect failure.
- [ ] Implement the repository and service; catch read errors and fall back.
- [ ] Write the additive migration: `archived_at`, three tables, indexes, seeds only when empty, no `anon`/`authenticated` grants.
- [ ] Run the service tests; expect pass.

### Task 3: Admin domain and service

**Files:** Create `src/modules/admin/{domain,errors,ports,validation,postgres-repository,service}.ts`, `server/instance.ts`, `service.test.ts`.

**Interfaces:**
- Produces: schemas for users, groups, members, audit, stats, music records, and messages.
- Produces: `AdminService` methods used by pages/actions: `getOverview`, `listUsers`, `listGroups`, `getGroupDetail`, `archiveGroup`, `restoreGroup`, `listMusicTracks`, `createMusicTrack`, `setMusicTrackActive`, `listMotivationMessages`, `createMotivationMessage`, `setMotivationMessageActive`, `listRecentAudit`.
- Produces: `AdminValidationError`, `AdminNotFoundError`, `AdminPersistenceError`, `toSafeAdminErrorMessage`.

- [ ] Write service tests for query trimming, unknown-group rejection, archive/restore clock timestamps, invalid music input, invalid/blank messages, and active toggling.
- [ ] Run the tests; expect failure.
- [ ] Implement schemas, validation, errors, in-memory test repository, and service.
- [ ] Implement parameterized Postgres queries, including single-statement audit writes.
- [ ] Run the tests; expect pass.

### Task 4: Admin routes and server actions

**Files:** Create `src/app/admin/layout.tsx`, `page.tsx`, `actions.ts`, the four child pages, and `src/components/admin/*`.

**Interfaces:**
- Consumes: `requireAdminPage`, `getAdminUser`, `getAdminService`, `AdminActionState`.
- Produces: `/admin`, `/admin/users`, `/admin/groups`, `/admin/groups/[id]`, `/admin/content`.

- [ ] Build the separate admin shell and nav outside `(app)`.
- [ ] Add the overview stat grid and recent audit table.
- [ ] Add searchable user and group tables and the group detail/member view.
- [ ] Add the content page with add/toggle forms.
- [ ] Add server actions that re-check the allowlist, validate input, log failures without raw errors, and revalidate affected paths.
- [ ] Add the operator-only Profile link.

### Task 5: Student app integration

**Files:** Modify `src/app/(app)/layout.tsx`, `app-shell.tsx`, `app/(app)/page.tsx`, `motivation-ticker.tsx`, `background-music-player.tsx`, `study-music-settings.tsx`, `settings/page.tsx`, groups domain/repository/service/in-memory repo.

- [ ] Add `archivedAt` to the group domain, map it, and filter archived groups from student reads.
- [ ] Pass published tracks from the app layout into the player; pass published messages into the ticker.
- [ ] Move music preferences to version 4 with `trackId` and a one-time version-3 index migration; keep volume/enabled.
- [ ] Show the live track count in Settings.
- [ ] Run `npm test`, `npm run lint`, `npm run typecheck`; fix regressions.

### Task 6: Live verification and docs

**Files:** Modify `e2e/study-journey.spec.ts`, `.env.example`, `README.md`, `docs/product/ground-stage.md`; create ADR `0006`.

- [ ] Add a non-operator `/admin` 404 browser test.
- [ ] Add an operator test gated by `STUDYOS_E2E_ADMIN_EMAIL`/`PASSWORD`.
- [ ] Apply migration `0004` to the configured Supabase database in a transaction; verify the seeded counts.
- [ ] Run gated integration tests; verify archive/restore hides the group and writes audit rows.
- [ ] Run the credentialed browser suite, including the operator test with a temporary allowlist.
- [ ] Run build, restart the dev server, and verify the running app.
- [ ] Update docs and report exact results; leave changes uncommitted.
