# Instruction examples

Weak and strong versions of instructions, with the reason for each difference. The strong versions are used in
this repository, unless they are labelled hypothetical.

## What makes an instruction work

It is **specific** enough to check, **placed** where it loads at the right time, and **necessary**, because
Claude would otherwise do something else.

## Specific instead of general

| Weak                   | Strong                                                                                                      |
| ---------------------- | ----------------------------------------------------------------------------------------------------------- |
| Write clean components | Presentational components take data through props. Only pages, panels, and the layout call hooks that fetch |
| Handle errors properly | Services raise a domain exception defined next to the service. Handlers translate it to an `HTTPException`  |
| Use our design system  | Do not use raw colors or default palette classes such as `text-gray-400`                                    |
| Write good tests       | Mock at the network, not at hooks or services                                                               |

You can look at a diff and decide whether each strong version was followed. That is the test.

## Say what to do instead

Weak:

```markdown
Don't use fetch in components.
```

Strong, from `apps/frontend/CLAUDE.md`:

```markdown
Add a function to `services/`, wrap it in a hook in `hooks/`, and use the hook in a component. ESLint rejects
`fetch` elsewhere.
```

A prohibition alone leaves Claude to invent the alternative.

## Give the reason

From `.claude/rules/backend.md`:

```markdown
Use `async def` only when the body awaits something: blocking code inside `async def` stalls the whole server.
```

With the reason, Claude can judge cases that the instruction does not mention.

## Refer to an example

From the `create-react-component` skill:

```markdown
_Panel_: connects one query hook to the UI. Models: `HealthPanel.tsx`, `ItemsPanel.tsx`.
```

One real file shows naming, imports, and structure, and it stays current, because it is compiled and tested.

## Root file

```markdown
- The backend owns the API contract. `packages/api-contracts/openapi.json` and `src/schema.d.ts` are generated:
  change the backend schemas, then run `make contracts`.
```

This belongs in the root file, because it matters for both applications and is not visible in either one alone.

## Path-specific rule

```markdown
---
paths:
  - '**/test_*.py'
  - '**/*.test.{ts,tsx}'
---

- When fixing a bug, first write the test that fails because of it.
```

It is true for two languages and only for test files, so neither project's `CLAUDE.md` is a good place.

## Skill step

```markdown
5. **Register** the router in `app/api/router.py`. Without this step the endpoint returns 404.
```

A step names the file, and here also the symptom of forgetting it.

## Agent boundary

```markdown
If the task needs a new or changed endpoint, stop. Report the path, method, and response shape that the frontend
needs. Do not invent a type or edit the contract.
```

"Stop" is followed by what to deliver. Otherwise an agent tries to complete the task somehow.

## Permission instead of an instruction

```json
{ "permissions": { "deny": ["Edit(//**/packages/api-contracts/openapi.json)"] } }
```

An instruction explains why the file is generated. The permission makes a mistake impossible with the edit
tools. The path begins with `//`, which means an absolute path, so the entry does not depend on the current
directory.

## Move an instruction

**Hypothetical.** A root file has grown over time:

```markdown
- Use TanStack Query for server data.
- Use snake_case in JSON.
- To release: update the version, write the changelog, tag, and push.
- Format with Prettier.
- Never commit .env files.
```

| Line           | New place                        | Reason                                          |
| -------------- | -------------------------------- | ----------------------------------------------- |
| TanStack Query | `apps/frontend/CLAUDE.md`        | Only relevant for one project                   |
| snake_case     | `apps/backend/CLAUDE.md`         | The backend owns the contract                   |
| Release steps  | A skill, started only by a user  | An ordered workflow with side effects           |
| Prettier       | Delete                           | `make format` and CI take care of it            |
| `.env` files   | `.gitignore` and `make validate` | Must hold without relying on anyone's attention |

The root file becomes shorter by five lines, and nothing is lost.

## Remove an instruction

Delete it if any of these is true:

- Claude does the right thing without it. Try a session without the line.
- A tool enforces it and explains the error.
- Nobody remembers which mistake it prevents.
- It describes something that no longer exists.
