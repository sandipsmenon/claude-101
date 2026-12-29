# Testing

Which tests exist, how to run them, and where a new one belongs.

## Run the tests

| Scope              | Command              |
| ------------------ | -------------------- |
| Everything         | `make test`          |
| Frontend           | `make test-frontend` |
| Backend            | `make test-backend`  |
| Everything CI runs | `make check`         |

One frontend file, or watch mode:

```bash
npm run test --workspace @playbook/frontend -- HealthPanel
```

```bash
npm run test:watch --workspace @playbook/frontend
```

One backend test, from `apps/backend`:

```bash
.venv/bin/python -m pytest tests/test_items.py -k deterministic
```

On Windows, the interpreter is `.venv\Scripts\python.exe`.

## What is tested where

| Level               | Location                               | Proves                                        |
| ------------------- | -------------------------------------- | --------------------------------------------- |
| Backend unit        | `apps/backend/app/tests/`              | Service logic, schema validation, settings    |
| Backend HTTP        | `apps/backend/tests/`                  | Status codes, exact JSON, CORS, documentation |
| Contract            | `apps/backend/tests/test_contract.py`  | `openapi.json` matches the application        |
| Frontend services   | `apps/frontend/src/tests/services/`    | URLs, and what each kind of failure becomes   |
| Frontend components | `apps/frontend/src/tests/components/`  | States and interactions of one component      |
| Frontend pages      | `apps/frontend/src/tests/pages/`       | Panels working together, partial failure      |
| Whole frontend      | `apps/frontend/src/tests/App.test.tsx` | Routing, navigation, header status            |

No automated test runs a browser against the real backend. The contract covers the shape of the data, but not
CORS or configuration. Check those with `make dev`.

## The network in frontend tests

Tests replace `fetch`, the outermost boundary, so services, hooks, and components all run for real.
`mockApi` answers every endpoint successfully unless you override it:

```tsx
mockApi({ '/api/v1/dashboard': () => new Response('', { status: 500 }) });
renderWithProviders(<OverviewPage />);

expect(await screen.findByRole('alert')).toHaveTextContent('Could not load summary');
```

An endpoint without a mock throws an error, so a test cannot call a real server by accident.

## Settings in backend tests

`tests/conftest.py` builds the application with `Settings(_env_file=None, ...)`. Without that, a test could
pass on one computer and fail on another because of a local `.env` file.

## Quality checks

| Tool            | Checks                                       | Configuration                               |
| --------------- | -------------------------------------------- | ------------------------------------------- |
| ESLint          | React, hooks, accessibility, types           | `apps/frontend/eslint.config.js`            |
| TypeScript      | Types, strict mode                           | `packages/shared-config/tsconfig.base.json` |
| Prettier        | Formatting of everything but Python          | `packages/shared-config/prettier.config.js` |
| Ruff            | Python linting and formatting                | `apps/backend/pyproject.toml`               |
| MyPy            | Python types, strict mode                    | `apps/backend/pyproject.toml`               |
| `make validate` | Instructions, links, secrets, OpenSpec files | `scripts/validate-repo.sh`                  |

## Test with Claude Code

- `/test` runs the tests that match your uncommitted changes.
- `/write-tests <file>` adds missing tests, and proves that each one can fail.
- The `test-engineer` agent does the same in a separate context and never edits production code.

## Common mistakes

- Mocking a hook or a service. The test then passes while the real connection is broken.
- Using `getBy…` for content that appears after a request. Use `await screen.findBy…`.
- Changing an assertion to make a refactoring pass. Either behaviour changed, or the test checked an
  implementation detail.
