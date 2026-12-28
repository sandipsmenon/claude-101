# Adding a new project

How to add an application or package so that people, CI, and Claude Code treat it like the existing ones.

## Before you start

Is it a separate project? It is if it runs or deploys on its own, or uses another language. Otherwise it is
probably a module in an existing application.

The examples below add a **hypothetical** Node.js service at `apps/notification-service/`. It is not in this
repository.

## 1. Create the project

Create `apps/notification-service/` with its own manifest, source, tests, and lint configuration. For a
JavaScript project:

1. Add the path to `workspaces` in the root `package.json`.
2. Name the package `@playbook/notification-service`.
3. Extend `@playbook/shared-config/tsconfig.base.json`.
4. Run `npm install` in the repository root.

For another language, keep the dependencies inside the project directory, as `apps/backend/.venv` does.

## 2. Connect the commands

Add `dev`, `test`, and `lint` scripts for the project to the root `package.json`, include them in the combined
scripts, and add Makefile targets. A new contributor should not need to learn new commands.

## 3. Add CI

Copy the closest workflow in `.github/workflows/`, and limit `paths` to the project and the packages it uses.

## 4. Write the project's `CLAUDE.md`

This file loads when Claude first works with a file in the project. Start small:

```markdown
# Notification service

Applies to `apps/notification-service/`.

## Layers

consumers/ receive events, services/ decide what to send, providers/ call email and SMS vendors.

## Conventions

- Consumers are idempotent: the same event may arrive twice.
- Providers are the only files that call a vendor.

## Commands

`make test-notifications` and `npm run lint:notifications` from the root.
```

Include only what Claude could not learn from reading the code. Add a convention when its absence causes a
mistake.

## 5. Add rules if they help

You need a rule only for conventions about a type of file. Existing rules may already apply. In this
example:

| Rule               | Applies to the new project?               |
| ------------------ | ----------------------------------------- |
| `general.md`       | Yes, it has no `paths`                    |
| `security.md`      | Yes, through `apps/**/*.{py,ts,tsx}`      |
| `testing.md`       | Yes, for `*.test.ts` files                |
| `documentation.md` | Yes, for its `README.md`                  |
| `frontend.md`      | No, it is limited to `apps/frontend/src/` |
| `backend.md`       | No, it is limited to `apps/backend/`      |

This is why the paths in `frontend.md` start with `apps/frontend/`. With `**/*.ts`, React conventions would
reach the Node.js service.

## 6. Update the shared files

- Add one row to the project table in the root `CLAUDE.md`. Nothing else in that file should change.
- Update the [architecture overview](../architecture/overview.md) and
  [monorepo structure](../architecture/monorepo-structure.md).
- Add variables to `.env.example`.
- Consider an agent only when the project has enough isolated work to delegate.

## 7. Verify

```bash
make check
```

Then start a new Claude Code session, ask it to read one file in the project, and run `/context all`. The new
`CLAUDE.md` and the rules you expect should be listed, and no others.

## Common mistakes

- Putting the project's conventions in the root `CLAUDE.md`, where every session pays for them.
- Copying the frontend's `CLAUDE.md` and changing names. Conventions that nobody chose are followed anyway.
- Creating the project's skill before its workflow has been repeated.

[Instructions for multiple projects](../claude-code/multi-project-instructions.md) has complete examples for a
Node.js service and a Terraform project.
