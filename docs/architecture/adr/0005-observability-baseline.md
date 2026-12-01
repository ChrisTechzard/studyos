# ADR 0005: Observability Baseline

- **Status**: Accepted
- **Date**: 2026-11-27
- **Deciders**: StudyOS founder + engineering copilot

## Context

StudyOS now has authenticated personal study and group loops, but failures are only surfaced as generic UI messages. There is no consistent, redacted record of authentication and mutation failures, which makes local debugging and later pilot support difficult. Adding a hosted vendor now would couple the app to a provider before we know our retention and sampling needs.

## Decision

- **Provider-agnostic port**: introduce `src/lib/observability/logger.ts` with a narrow `Logger` interface (`info`, `warn`, `error`) that accepts an event name and a context object.
- **Structured console adapter**: the default implementation writes one JSON object per event to a sink (stdout by default), with `timestamp`, `level`, `event`, and `message` fields. The sink is injectable for deterministic tests and future vendor adapters.
- **Redaction by default**: context keys matching password/token/secret/email/invite/authorization/cookie are replaced with `[redacted]`; nested objects are sanitized with a depth limit, and long primitive values are truncated. Raw error objects are never logged.
- **Typed failures only**: authentication actions and server actions log the action name, outcome, and typed error code/message. They do not log form values, user emails, invite codes, or stack traces.
- **Scope**: log auth sign-in/sign-up/sign-out outcomes and study/group server-action failures. Domain services remain pure and logger-free; their typed errors are the contract that action boundaries translate into logs.
- **Future providers**: a Sentry/OpenTelemetry adapter can implement the same `Logger` port behind a composition switch without changing call sites.

## Consequences

### Positive

- Critical failures become searchable structured events without a vendor dependency.
- Redaction is centralized and testable instead of being repeated at each call site.
- Services keep deterministic behavior; observability stays at the infrastructure boundary.
- A future provider swap is a single adapter change.

### Negative / Risks

- Console logs are ephemeral and are not a substitute for hosted error tracking during a pilot.
- Redaction is key/value based; engineers must avoid passing unrecognized sensitive field names.
- High-volume actions could be noisy; sampling and log levels can be added later without changing call sites.

## Compliance

- No secrets, emails, passwords, tokens, cookies, or invite codes may appear in log output.
- Logger tests assert redaction, nesting, truncation, and injectable sinks.
- Typecheck, lint, unit tests, integration tests, E2E journey, and production build must pass before merge.
