# 0001. Monorepo with plain tooling

- Status: Accepted
- Date: 2026-12-28

## Context

The playbook must show how one AI assistant works across projects in different languages. Readers should
understand the whole setup quickly and be able to copy it.

## Decision

We will keep all projects in one repository, link the JavaScript projects with npm workspaces, give the
backend an ordinary virtual environment, and start everything from a Makefile that wraps npm scripts.

## Alternatives considered

- **Separate repositories.** A change to the API and the interface would need two coordinated pull requests,
  and an assistant would see only half of it.
- **Nx, Turborepo, or Bazel.** Their caching and task graphs help large repositories. With two applications
  they add concepts and save seconds.
- **Only a Makefile.** Windows has no `make` by default. With npm scripts underneath, every platform has the
  same commands.

## Consequences

- One pull request can change both applications and the contract between them.
- Every test of a project runs each time, because nothing is cached. If CI becomes slow, a build system is
  worth another look.
