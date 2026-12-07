# Implementation Plan

## Phase 0 - Audit/baseline (done)
- [x] Inspect repo/stack/routes/migrations/auth.
- [x] Read master spec.
- [x] Create persistent memory docs.
- [x] Run baseline tests/build and record evidence.

## Phase 1 - Secure architectural foundation (in progress)
- [x] Add migration 0005: institutions, institution_memberships, profile academic context, audit log.
- [x] Apply migration 0005 (approved) and verify DB objects/data intact.
- [x] Fix RLS recursion (0006) and suspension visibility (0007).
- [x] Implement institution module with server-side guards.
- [x] Real DB RLS/tenant-isolation negative tests (14/14 pass).
- [x] Real service authorization tests (10/10 pass).
- [ ] Add gated integration tests in repo (vitest) for tenant isolation.
- [ ] Address BYPASSRLS app-role risk (documented; consider least-privilege role later).

## Phase 2 - Institutional admin foundation
- [x] Platform admin: institution create/list/status.
- [x] Institution admin assignment UI/action (platform admin).
- [x] Membership verification/suspension workflow (basic).
- [x] Institution admin console `/institution` scoped to verified institution admin/moderator.
- [ ] Institution profile/branding config editor.

## Phase 3 - Core student OS
- [x] Onboarding: choose institution or independent learner.
- [x] Persist active institution/account type.
- [x] Personalize shell by institution.
- [ ] Complete academic profile capture.
- [ ] Dashboard integration with institution context.

## Phase 4 - Institutional content/collaboration
- [ ] Announcements/events/resources/courses structures (institution-scoped).
- [ ] Institution communities/groups linkage.
- [ ] Reporting/moderation basics.

## Phase 5 - AI
- [ ] Keep placeholder honest; only integrate if configured.

## Phase 6/7 - Quality/release
- [x] Typecheck/lint/tests/build pass (current slice).
- [ ] Full integration/e2e/authenticated browser verification.
- [ ] Security review closure.
- [ ] Deployment prep.
