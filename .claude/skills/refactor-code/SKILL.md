---
name: refactor-code
description: Improve the structure of existing code without changing its behaviour. Use when the user asks to refactor, simplify, split, rename, or remove duplication. Not for bug fixes or new features.
argument-hint: '<file or area> [goal]'
---

# Refactor code

## Purpose

Make code easier to change, in small steps, while its behaviour stays provably the same.

## When to use

- A unit has several responsibilities, duplicated logic, or misleading names.
- Structure blocks a planned change.

If behaviour should change, that is a separate change. Do it before or after, not during.

## Prerequisites

- A specific goal, such as "separate validation from formatting". "Make it cleaner" is not enough, so
  ask what is hard about the code today.
- Passing tests that cover the current behaviour.

Target: $ARGUMENTS

## Steps

1. **Record the baseline.** Run the project's tests. Read the target and every caller.
2. **Close test gaps first.** If the behaviour is not covered, use the `write-tests` skill. Tests must
   pass on the old code.
3. **State the plan** in two or three sentences: the problem, the new structure, and what stays the
   same.
4. **Take one step at a time**: rename, extract, move, or inline. Run the tests after each step.
5. **Update all callers and delete the old code.** Leave no aliases behind.
6. **Compare.** If the result is not clearly simpler, revert it and say so.

## Repository conventions

- The layers in each project's `CLAUDE.md` show where extracted code belongs.
- Public behaviour includes API paths, JSON fields, status codes, accessible names, and visible text.
- Do not edit assertions. Only imports or names in tests may change.

## Validation

```bash
make lint
make test
npm run contracts:check
git status --short packages/api-contracts
```

The last command must print nothing after a backend refactor. A changed contract means changed
behaviour.

## Expected output

- a smaller or clearer structure, with the same tests passing
- a summary of what moved where, and why it is easier to change now
- unrelated problems you noticed, reported but not fixed

## Example

```text
/refactor-code apps/backend/app/services/items_service.py separate the stub data from the service
```
