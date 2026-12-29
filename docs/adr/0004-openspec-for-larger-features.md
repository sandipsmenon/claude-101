# 0004. OpenSpec for larger features

- Status: Accepted
- Date: 2026-12-29

## Context

The layered instructions tell an agent how to write code here. They do not say what a new feature should do. For
features that affect both applications, the requirements existed only in a conversation, and misunderstandings
appeared in the finished code.

## Decision

We will plan features that span projects or have unclear requirements with OpenSpec. One
`openspec/` directory in the root covers all projects. The CLI is a pinned development dependency, and its
skills are part of the repository.

## Alternatives considered

- **Only plan mode or `/implement-feature`.** Good for small features. The plan disappears with the
  conversation, so nobody can review it in a pull request or read it later.
- **Our own templates in `docs/`.** No dependency, but we would have to build the order of steps, the validation, and
  the merging of requirements ourselves.
- **OpenSpec for every change.** Consistent, but the effort for small changes would lead people to avoid it.
- **One `openspec/` directory for each application.** A feature for both would need two plans.

## Consequences

- A person approves the requirements before code is written, and every scenario can be traced to a test.
- The repository gains generated skills and one more dependency, which changes often. Pinning the version makes
  updates deliberate.
- Specifications are only useful while they are true. Changes must be archived, and reviews must check this.
