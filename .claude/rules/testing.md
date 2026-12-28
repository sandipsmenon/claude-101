---
description: Testing standards for every project
paths:
  - '**/test_*.py'
  - '**/conftest.py'
  - '**/*.test.{ts,tsx}'
  - 'apps/frontend/src/tests/**'
---

# Testing standards

- Test behaviour that a user or caller can observe. A refactor that keeps behaviour must not break a
  test.
- Name a test for the behaviour it proves: `test_cors_ignores_unknown_origin`, or
  `it('explains an empty result')`.
- Arrange, act, and assert, separated by blank lines. Test one behaviour at a time.
- Cover the success case, each distinct failure, and the boundary values.
- Use parametrized tests (`pytest.mark.parametrize`, `it.each`) when only the data differs.
- No real network, clock, or randomness, and no dependence on the order of tests.
- Replace the outermost boundary only. If a test needs several mocks, reconsider the design.
- Do not use snapshot tests. They record output without saying what matters.
- When fixing a bug, first write the test that fails because of it.
