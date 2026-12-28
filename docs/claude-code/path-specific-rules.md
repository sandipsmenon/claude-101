# Path-specific rules

How to apply an instruction only to certain files, with the patterns this repository uses and what they match.

## Format

A rule is a Markdown file in `.claude/rules/`. The `paths` list limits when it loads:

```markdown
---
description: Code-level conventions for the Python backend
paths:
  - 'apps/backend/**/*.py'
---

# Python conventions

- Annotate every parameter and return value.
```

`paths` is [the only field that Claude Code reads](https://code.claude.com/docs/en/memory). The `description`
here is for people. Unlike the description of a skill, it does not influence when the rule loads. Other fields,
such as `globs`, are ignored without a warning, and the rule then loads in every session.

## When a rule loads

A rule loads when Claude reads, writes, or edits a file that matches. That has two consequences:

- Mentioning "the frontend" in a prompt loads nothing. Touching a file does.
- When Claude creates a file, the rule may arrive only with the first write. That is why the skills here begin
  with "read the closest existing example". Reading it loads the rules before any code is written.

## Rules in this repository

| Rule               | Patterns                                                                             | Scope                                        |
| ------------------ | ------------------------------------------------------------------------------------ | -------------------------------------------- |
| `general.md`       | None                                                                                 | Every session                                |
| `frontend.md`      | `apps/frontend/src/**/*.tsx`, `apps/frontend/src/**/*.ts`                            | Source and tests; not `vite.config.ts`       |
| `backend.md`       | `apps/backend/**/*.py`                                                               | All of the backend's Python, including tests |
| `testing.md`       | `**/test_*.py`, `**/conftest.py`, `**/*.test.{ts,tsx}`, `apps/frontend/src/tests/**` | Tests and helpers of every project           |
| `documentation.md` | `docs/**/*.md`, `**/README.md`, `CONTRIBUTING.md`                                    | Documentation; not `CLAUDE.md`               |
| `security.md`      | `apps/**/*.{py,ts,tsx}`, `**/Dockerfile`, `.github/workflows/**`, and others         | Code, containers, automation, settings       |

## Pattern reference

Patterns are relative to the directory that contains `.claude/`, wherever you started the session.

| Pattern         | Matches                                             | Does not match           |
| --------------- | --------------------------------------------------- | ------------------------ |
| `docs/**/*.md`  | `docs/adr/README.md`, and files directly in `docs/` | `README.md` in the root  |
| `**/README.md`  | `README.md` in any directory, including the root    | `readme.txt`             |
| `**/*.{ts,tsx}` | `.ts` and `.tsx` files anywhere                     | `eslint.config.js`       |
| `**/test_*.py`  | `tests/test_items.py`                               | `tests/conftest.py`      |
| `**/test.py`    | Only files named exactly `test.py`                  | `test_items.py`          |
| `*.md`          | Markdown files in any directory                     | —                        |
| `/*.md`         | Markdown files in the root only                     | `docs/guides/testing.md` |

Two of them often surprise people:

- **`**/test.py` does not find pytest files.** They are named `test_*.py`. A testing rule with that pattern would
  never load, and nothing would report it.
- **`*.md` is not limited to the root.** Begin with `/` for that.

## One file, several rules

Reading `apps/backend/tests/test_items.py` loads three rules, and each adds a different aspect:

| Rule          | Contributes                       |
| ------------- | --------------------------------- |
| `backend.md`  | How Python is written             |
| `testing.md`  | How a test is structured          |
| `security.md` | How input and secrets are handled |

This only works because the rules do not repeat or contradict each other. Before you add a line, search the
other rules that can match the same file.

## Rules inside a project

A project can have its own `.claude/rules/` directory, for example `apps/backend/.claude/rules/`. Those rules
load on demand, and their patterns are relative to the project. That is useful when teams own their projects.
This repository keeps all rules together, because it is small and you should see them in one place.

## Add a rule

1. Create `.claude/rules/<topic>.md` with `paths`.
2. Run `make validate`. It reports a pattern that matches no file, and unknown fields.
3. In a new session, ask Claude to read a matching file, then check `/context all`.
4. Read a file that should **not** match, and check again.

## Common mistakes

- Leaving out quotation marks. `paths: [**/*.ts]` is invalid YAML, because `*` has a special meaning. Claude Code
  then ignores the frontmatter and loads the rule everywhere.
- Using a pattern that is too broad. `**/*.ts` would apply React conventions to a future Node.js service.
- Writing a rule for one file. Put a comment in that file instead.
- Expecting enforcement. A rule is guidance; ESLint and Ruff enforce.
