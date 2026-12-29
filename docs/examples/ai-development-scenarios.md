# AI development scenarios

Seven tasks that show how instructions, rules, skills, and agents work together. Try them in a new session that
starts in the repository root, and discard the changes afterwards with Git.

In every scenario, the root `CLAUDE.md` and `rules/general.md` are already loaded. The tables list what is added
to them.

| Scenario                                                                 | Skill                                       | Agent               |
| ------------------------------------------------------------------------ | ------------------------------------------- | ------------------- |
| [1. React component](#scenario-1-create-a-react-component)               | `create-react-component`                    | Optional            |
| [2. FastAPI endpoint](#scenario-2-create-a-fastapi-endpoint)             | `add-api-endpoint`                          | Optional            |
| [3. Page with an endpoint](#scenario-3-add-a-page-that-uses-an-endpoint) | `openspec-propose`, `openspec-apply-change` | One after the other |
| [4. Tests](#scenario-4-write-tests-for-existing-functionality)           | `write-tests`                               | `test-engineer`     |
| [5. Refactoring](#scenario-5-refactor-a-backend-service)                 | `refactor-code`                             | No                  |
| [6. Review](#scenario-6-review-code-for-security-and-maintainability)    | `code-review`                               | `code-reviewer`     |
| [7. New application](#scenario-7-add-an-independent-application)         | None                                        | No                  |

## Scenario 1: Create a React component

**Prompt**

```text
/create-react-component CopyButton copies the response body in the API explorer, and confirms that it was copied
```

| Aspect      | In this scenario                                                             |
| ----------- | ---------------------------------------------------------------------------- |
| `CLAUDE.md` | `apps/frontend/CLAUDE.md`                                                    |
| Rules       | `frontend.md`, `security.md`; `testing.md` when the test is opened           |
| Skill       | `create-react-component`                                                     |
| Agent       | Not necessary. `frontend-specialist` if you want to continue with other work |

**Expected changes**

- `apps/frontend/src/components/CopyButton.tsx`, new
- `apps/frontend/src/tests/components/CopyButton.test.tsx`, new
- `apps/frontend/src/components/ApiResponseViewer.tsx`, which uses it

**Validate**

```bash
make test-frontend
```

```bash
npm run lint:frontend
```

**Notice** that Claude reads existing components first. That finds `Button`, which it should reuse, and loads the
rules before it writes code. Check that a failed copy is also handled: browsers can refuse clipboard access.

## Scenario 2: Create a FastAPI endpoint

**Prompt**

```text
Add an endpoint that returns a single item by ID, and 404 if it does not exist. Backend only.
```

| Aspect      | In this scenario                                                        |
| ----------- | ----------------------------------------------------------------------- |
| `CLAUDE.md` | `apps/backend/CLAUDE.md`                                                |
| Rules       | `backend.md`, `security.md`; `testing.md` for tests                     |
| Skill       | `add-api-endpoint`, because the `items` resource exists                 |
| Agent       | `backend-specialist` is appropriate: the task is limited to one project |

**Expected changes**

- `apps/backend/app/services/items_service.py`: `get_item` and `ItemNotFoundError`
- `apps/backend/app/api/routes/items.py`: `GET /items/{item_id}`
- `apps/backend/tests/test_items.py` and `apps/backend/app/tests/test_services.py`
- `packages/api-contracts/openapi.json` and `src/schema.d.ts`, regenerated
- `README.md`: one row in the API table

**Validate**

```bash
make test-backend
```

```bash
npm run contracts:check
```

**Notice** that the prompt names no skill. The description of `add-api-endpoint` matches, and that of
`create-python-api` excludes existing resources. If Claude forgets `make contracts`, the contract test fails and
says what to do.

## Scenario 3: Add a page that uses an endpoint

**Prompt**

```text
/openspec-propose a Deployments page that lists deployments with project, environment, and status, from a new API
```

| Aspect      | In this scenario                                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------- |
| `CLAUDE.md` | First `apps/backend/CLAUDE.md`, then `apps/frontend/CLAUDE.md`                                      |
| Rules       | `backend.md`, `frontend.md`, `security.md`, `testing.md`                                            |
| Skills      | `openspec-propose` for the plan. While applying: `create-python-api`, then `create-react-component` |
| Agent       | Possible, one after the other: `backend-specialist`, then `frontend-specialist`                     |

**Expected changes**

- `openspec/changes/<name>/`: the plan, before any code
- Backend: schema, service, route, dependency, registration in `app/api/router.py`, and tests
- `packages/api-contracts/`: regenerated files, and new names in `src/index.ts`
- Frontend: service function, query key, hook, `DeploymentsPanel.tsx`, `DeploymentsPage.tsx`, the route in
  `App.tsx`, a link in `SidebarNav.tsx`, and tests

**Validate**

```bash
make check
```

```bash
make dev
```

Open <http://localhost:5173/deployments>. Then stop the backend, and check the error state.

**Notice** that the skill writes a plan to `openspec/changes/` and stops. Review it, then start
`/openspec-apply-change`. [Spec-driven development](../guides/spec-driven-development.md) explains each step. Do not run the
two agents at the same time: the frontend needs types that exist only after the backend is finished.

## Scenario 4: Write tests for existing functionality

**Prompt**

```text
Use the test-engineer agent to find untested behaviour in apps/frontend/src/components/QueryState.tsx, and to test it.
```

| Aspect      | In this scenario                                         |
| ----------- | -------------------------------------------------------- |
| `CLAUDE.md` | `apps/frontend/CLAUDE.md`, loaded in the agent's context |
| Rules       | `frontend.md`, `testing.md`, `security.md`               |
| Skill       | `write-tests`, already loaded by the agent               |
| Agent       | `test-engineer`. Test output stays out of your context   |

**Expected changes**

- `apps/frontend/src/tests/components/QueryState.test.tsx`, new
- No change to `QueryState.tsx`

**Validate**

```bash
make test-frontend
```

```bash
git status --short
```

**Notice** that existing tests cover loading, error, and retry through `HealthPanel`. The disabled "Retrying…"
button is not covered. A good result adds that, and does not repeat the rest.

## Scenario 5: Refactor a backend service

**Prompt**

```text
/refactor-code apps/backend/app/services/items_service.py separate the stub data from the service, so that a
database can replace it later
```

| Aspect      | In this scenario                                                 |
| ----------- | ---------------------------------------------------------------- |
| `CLAUDE.md` | `apps/backend/CLAUDE.md`                                         |
| Rules       | `backend.md`, `security.md`                                      |
| Skill       | `refactor-code`                                                  |
| Agent       | No. The change is small, and you will want to discuss the design |

**Expected changes**

- `apps/backend/app/services/items_service.py`, and a new module that holds the data
- `apps/backend/app/api/dependencies.py`, if the service receives its data source
- No change to assertions or to `packages/api-contracts/`

**Validate**

```bash
make test-backend
```

```bash
git status --short packages/api-contracts
```

The second command must print nothing.

**Notice** the tension with "Add an abstraction at its second real use" in the root file. Claude should mention it,
and prefer a small step to a complete repository pattern. It is a good moment to answer "not yet".

## Scenario 6: Review code for security and maintainability

Make a change first. For example, set `allow_origins=["*"]` in `apps/backend/app/main.py`.

**Prompt**

```text
/review
```

| Aspect      | In this scenario                                                        |
| ----------- | ----------------------------------------------------------------------- |
| `CLAUDE.md` | Those of the changed projects; here `apps/backend/CLAUDE.md`            |
| Rules       | Those that match the changed files; here `backend.md` and `security.md` |
| Skill       | `code-review`, already loaded by the agent                              |
| Agent       | `code-reviewer`. It has no Edit tool and does not know your reasons     |

**Expected changes**

None. The result is a list of findings. For the example, it should contain:

- the wildcard origin, which `security.md` forbids
- `test_cors_ignores_unknown_origin`, which now fails

**Validate**

```bash
git diff
```

The diff contains only your change. Check each finding in the code before you fix it.

**Notice** that you can run the same review inside your conversation with `/code-review`. Use the agent when the
code was written in this conversation.

## Scenario 7: Add an independent application

**Prompt**

```text
Add a Node.js and TypeScript service in apps/notification-service that accepts POST /notifications and logs the
message. Follow docs/guides/adding-a-new-project.md. Show me the plan first.
```

| Aspect      | In this scenario                                                             |
| ----------- | ---------------------------------------------------------------------------- |
| `CLAUDE.md` | Only the root file at first. The task creates the service's own file         |
| Rules       | `security.md` and `testing.md` match the new files. `frontend.md` does not   |
| Skill       | None fits. The guide contains the steps. Create a skill if you do this often |
| Agent       | No. The task has many decisions, and no specialist covers it                 |

**Expected changes**

- `apps/notification-service/`: `package.json`, `tsconfig.json`, `src/`, tests, and `CLAUDE.md`
- Root: `workspaces` and scripts in `package.json`, `Makefile`, and one row in `CLAUDE.md`
- `.github/workflows/notification-service-ci.yml`
- `docs/architecture/overview.md` and `monorepo-structure.md`

**Validate**

```bash
npm install
```

```bash
make check
```

**Notice** that the guide is mentioned in the prompt. Documents in `docs/` are not loaded automatically. The
existing project files and rules should remain unchanged.

## What the scenarios have in common

1. You describe the result. The instructions supply the conventions.
2. Claude reads similar code before it writes, which also loads the rules.
3. Every task ends with commands that can fail.
4. You read the diff.
