---
name: write-tests
description: Write or improve automated tests for existing code in the frontend or backend. Use when the user asks for tests or coverage, or wants a bug reproduced as a failing test.
argument-hint: '<file, feature, or bug>'
---

# Write tests

## Purpose

Prove the behaviour of existing code with tests that fail for one clear reason.

## When to use

- Existing behaviour has no test, or only its success case is tested.
- A bug needs a failing test before it is fixed.

The skills that create code already include their own tests.

## Prerequisites

- The file, feature, or bug to test.
- A passing suite. Run it first, so that a new failure is certainly yours.

Target: $ARGUMENTS

## Steps

1. **Read the code and its current tests.** Write down each behaviour a caller can observe, and mark the
   untested ones.
2. **Choose the level.** Use the lowest level that proves the behaviour:

   | Behaviour                         | Location                              |
   | --------------------------------- | ------------------------------------- |
   | Python logic or validation        | `apps/backend/app/tests/`             |
   | Status codes, JSON, CORS          | `apps/backend/tests/`                 |
   | Component states and interactions | `apps/frontend/src/tests/components/` |
   | Several components on one page    | `apps/frontend/src/tests/pages/`      |
   | Requests and API errors           | `apps/frontend/src/tests/services/`   |

3. **Copy the matching pattern** from [references/patterns.md](references/patterns.md).
4. **Write failure and boundary cases first.** They are the ones usually missing.
5. **Prove that each test can fail.** Break the code briefly, see the right test fail, and restore it. A
   test that never failed proves nothing.
6. **Run the whole project's suite.**

## Repository conventions

`.claude/rules/testing.md` loads when you open a test file. In addition:

- Do not change production code. If a test exposes a bug, report it.
- Reuse the fixtures in `conftest.py` and the helpers in `testUtils.tsx`.

## Validation

```bash
make test-backend
make test-frontend
make lint
```

Run the suite of the project you changed. After step 5, check `git diff` to confirm that the production
code is restored.

## Expected output

- new or extended test files, and no change to production code
- a list of behaviours with the test that proves each one
- behaviours left untested, with the reason

## Example

```text
/write-tests apps/frontend/src/components/QueryState.tsx
```

Finds that nothing checks the disabled "Retrying…" button, and adds a test for it.
