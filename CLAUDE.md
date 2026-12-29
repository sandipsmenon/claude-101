# AI Engineering Monorepo Playbook

A reference monorepo that shows how layered instructions guide Claude Code across several projects.
The applications are deliberately small. The instruction system is the product, so treat changes to
`CLAUDE.md` files and `.claude/` with the same care as code.

## Projects

| Path                      | What it is                              | Stack                                             |
| ------------------------- | --------------------------------------- | ------------------------------------------------- |
| `apps/frontend/`          | Developer dashboard                     | React, TypeScript, Vite, Tailwind, TanStack Query |
| `apps/backend/`           | Stubbed JSON API under `/api/v1`        | Python 3.12+, FastAPI, Pydantic                   |
| `packages/api-contracts/` | OpenAPI document and generated TS types | Generated from the backend                        |
| `packages/shared-config/` | Prettier and TypeScript base config     | JSON, JavaScript                                  |
| `docs/`                   | Architecture, guides, ADRs              | Markdown                                          |
| `openspec/`               | Feature specs and planned changes       | Markdown, managed by OpenSpec                     |

## Boundaries

- The applications share no code. They communicate over HTTP only.
- The backend owns the API contract. `packages/api-contracts/openapi.json` and `src/schema.d.ts` are
  generated: change the backend schemas, then run `make contracts`.
- `apps/*` may depend on `packages/*`, never the reverse, and never on another app.
- Keep a change inside one project unless the task needs more. A new endpoint used by the UI spans
  both; a styling fix does not.

## Commands

Run from the repository root. Each `make` target wraps an `npm run` script of a similar name.

| Command                                   | Purpose                                     |
| ----------------------------------------- | ------------------------------------------- |
| `make install`                            | Install everything and create `.env`        |
| `make dev`                                | Run both apps (ports 5173 and 8000)         |
| `make test-frontend`, `make test-backend` | Test one project                            |
| `make lint`                               | Lint, type-check, and check formatting      |
| `make format`                             | Format and apply safe fixes                 |
| `make contracts`                          | Regenerate the contract after an API change |
| `make validate`                           | Check instructions, doc links, structure    |
| `make check`                              | Everything CI runs                          |

## Principles

- Choose the simplest design that meets the request. Add an abstraction at its second real use.
- Write explicit types at every module boundary.
- Separate transport, business logic, and presentation.
- Name things for what they mean in the domain. Comment on why, not what.
- Every behaviour change comes with a test that fails without it.
- Never commit secrets. Configuration comes from the environment and is listed in `.env.example`.

## Where the other instructions are

- Project conventions: `apps/frontend/CLAUDE.md` and `apps/backend/CLAUDE.md`. Claude Code loads each
  one when you first work with a file in that directory. Before planning work in a project whose
  files you have not opened yet, read its `CLAUDE.md`.
- File-type conventions: `.claude/rules/`. A rule with `paths` loads when you touch a matching file.
- Workflows: `.claude/skills/`. Use the matching skill instead of improvising the steps.

## Plan features with OpenSpec

- A feature that spans both applications or has unclear requirements starts as a change in
  `openspec/changes/`, written with the `openspec-propose` skill. So does any change to behaviour that
  `openspec/specs/` describes. Smaller work, such as one clear endpoint, does not need one.
- A person reviews the plan before any code is written. Then use `openspec-apply-change`.
- `openspec/specs/` says what the system does now. Read the relevant spec before changing behaviour.
- The CLI is a pinned development dependency. A session hook puts it on the `PATH`. If `openspec` is not
  found, run `npx openspec`.

## Skills and agents

- Add a **skill** when the same multi-step workflow has been explained twice. Facts and conventions
  belong in `CLAUDE.md` or a rule instead.
- Use an **agent** when work is confined to one project and would fill this conversation with detail,
  or when a fresh view is valuable, as in review. Do small or cross-project edits directly.

## Definition of done

1. `make lint` and the tests of every project you changed pass.
2. `make contracts` ran if the API changed.
3. Docs match reality. A change to structure, boundaries, commands, or data flow updates
   `docs/architecture/`; a decision that was hard to make gets an ADR in `docs/adr/`.
4. `make validate` passes if you touched instructions, docs, or file locations.
