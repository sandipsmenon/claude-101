# 0002. Generated API contract

- Status: Accepted
- Date: 2026-12-28

## Context

The backend is written in Python and the frontend in TypeScript. If each describes the API by hand, the
descriptions drift apart and the difference appears only at runtime. AI assistants make this more likely,
because a plausible hand-written type looks correct in review.

## Decision

We will export the OpenAPI document from FastAPI, generate TypeScript types from it, and commit both to
`packages/api-contracts`. Automated checks fail when either is out of date.

## Alternatives considered

- **Hand-written types in the frontend.** Simple at first, but nothing detects drift.
- **A generated client.** It would save a few functions, and hide the service layer that this repository
  wants to demonstrate.
- **Generate without committing.** The frontend could then not be built or tested without Python, and
  contract changes would not appear in a diff.

## Consequences

- A contract change is visible in review and breaks the frontend at compile time.
- Developers must run `make contracts` after changing a schema. The failing test says so.
- `openapi-typescript` requires TypeScript 5, which holds back an upgrade to a newer major version.
