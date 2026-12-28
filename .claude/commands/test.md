---
description: Run the tests that are relevant to the current changes
argument-hint: '[frontend | backend | all | test name]'
allowed-tools: Bash(git status *), Bash(make test), Bash(make test-frontend), Bash(make test-backend)
---

Run the relevant tests and explain any failure.

Requested scope: $ARGUMENTS

Changed files at the moment:

!`git status --short`

Choose what to run. A requested scope always wins. Otherwise use the changed files:

| Changed path             | Run                  |
| ------------------------ | -------------------- |
| `apps/frontend/`         | `make test-frontend` |
| `apps/backend/`          | `make test-backend`  |
| `packages/`, root config | `make test`          |
| Only docs or `.claude/`  | `make validate`      |
| Nothing                  | `make test`          |

For a single test name, use the command in the `CLAUDE.md` of that project.

Report the number of tests that passed and failed. For each failure, give the cause, say whether the
test or the code is wrong, and propose a fix. Do not change code unless the user asks.
