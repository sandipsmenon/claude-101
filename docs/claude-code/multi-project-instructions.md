# Instructions for multiple projects

How one repository gives four different projects the right instructions, without changing the global ones.

Projects 1 and 2 exist here. Projects 3 and 4 are **hypothetical**: the examples are complete, but no such code
is in this repository.

| Project               | Path                         | Status       | Own `CLAUDE.md` | Own rule       | Inherits                         |
| --------------------- | ---------------------------- | ------------ | --------------- | -------------- | -------------------------------- |
| React frontend        | `apps/frontend/`             | Exists       | Yes             | `frontend.md`  | Root, general, testing, security |
| Python backend        | `apps/backend/`              | Exists       | Yes             | `backend.md`   | Root, general, testing, security |
| Node.js notifications | `apps/notification-service/` | Hypothetical | Yes             | `node.md`      | Root, general, testing, security |
| Terraform             | `infrastructure/`            | Hypothetical | Yes             | `terraform.md` | Root, general                    |

## Project 1: React frontend

Structure is in [`apps/frontend/CLAUDE.md`](../../apps/frontend/CLAUDE.md), and code style in
[`.claude/rules/frontend.md`](../../.claude/rules/frontend.md).

| Requirement            | Instruction                                                | Also enforced by         |
| ---------------------- | ---------------------------------------------------------- | ------------------------ |
| TypeScript             | "Do not use `any` or the non-null `!`"                     | `strict` mode, ESLint    |
| Functional components  | "Function components with named exports"                   | —                        |
| Reusable UI components | "Compose the existing primitives before creating new ones" | —                        |
| React Testing Library  | "Mock at the network, not at hooks or services"            | —                        |
| Accessibility          | "Use the semantic element before any ARIA attribute"       | `eslint-plugin-jsx-a11y` |

## Project 2: Python backend

Structure is in [`apps/backend/CLAUDE.md`](../../apps/backend/CLAUDE.md), and code style in
[`.claude/rules/backend.md`](../../.claude/rules/backend.md).

| Requirement      | Instruction                                                 | Also enforced by     |
| ---------------- | ----------------------------------------------------------- | -------------------- |
| Python typing    | "Annotate every parameter and return value"                 | MyPy in strict mode  |
| FastAPI          | "A condition or a loop in a handler belongs in the service" | —                    |
| Pydantic schemas | "Declare the return type"                                   | FastAPI validates it |
| Service layer    | "A service never imports from `app.api`"                    | —                    |
| Pytest           | "Replace a collaborator with `app.dependency_overrides`"    | —                    |

The third column matters. Where a tool can enforce a requirement, the instruction can be short.

## Project 3: Future Node.js service

> **Hypothetical.** `apps/notification-service/` does not exist.

This project shares a language with the frontend, but not its conventions. It needs a file of its own and one
rule.

`apps/notification-service/CLAUDE.md`:

```markdown
# Notification service

Applies to `apps/notification-service/`. Node.js and TypeScript. No user interface.

## Layers

- `src/consumers/`: receive events and validate them. No business logic.
- `src/services/`: decide who gets which message.
- `src/providers/`: call email and SMS vendors. Each implements `NotificationProvider`.

Dependencies point from consumers to services to providers.

## Conventions

- Consumers are idempotent. Use the event ID to detect duplicates.
- Every vendor call has a timeout and a limited number of retries.
- Services receive providers through their constructor.

## Tests

- Unit tests are next to the source as `*.test.ts` and use fake providers.
- Integration tests are in `tests/integration/` and use a local queue, never a real vendor.
```

`.claude/rules/node.md`:

```markdown
---
description: Code-level conventions for Node.js services
paths:
  - 'apps/notification-service/**/*.ts'
---

# Node.js conventions

- Use built-in modules with the `node:` prefix before adding a package.
- Handle every promise. Do not leave one floating.
- Validate `process.env` once at startup, and pass typed configuration on.
- Stop accepting work on SIGTERM, and finish what is in progress.
```

**What stays the same:** `frontend.md` does not match, because its patterns begin with `apps/frontend/src/`.
`testing.md` and `security.md` already match. The root `CLAUDE.md` gets one new row in its project table.

## Project 4: Infrastructure project

> **Hypothetical.** `infrastructure/` does not exist.

Mistakes are more expensive here, so the instructions are supported by permissions.

`infrastructure/CLAUDE.md`:

```markdown
# Infrastructure

Applies to `infrastructure/`. Terraform. Changes affect running systems.

## Structure

- `modules/`: reusable modules without provider configuration.
- `environments/<name>/`: one root module and one state per environment.

## Workflow

1. Edit, then run `terraform fmt -recursive` and `terraform validate`.
2. Run the security scan: `trivy config infrastructure/`.
3. Run `terraform plan`, and show the user every resource that is replaced or destroyed.
4. Stop. A person applies the change through CI.
```

`.claude/rules/terraform.md`:

```markdown
---
description: Conventions and security requirements for Terraform
paths:
  - 'infrastructure/**/*.{tf,tfvars}'
---

# Terraform conventions

- Never write a credential in code, a default, or a `.tfvars` file. Reference the secret manager.
- Mark sensitive variables and outputs with `sensitive = true`.
- Give each variable a type, a description, and, where possible, a validation.
- Pin provider and module versions.
- Do not use `0.0.0.0/0` for incoming traffic or `*` in an IAM action.
```

Additions to `.claude/settings.json`:

```json
{
  "permissions": {
    "allow": ["Bash(terraform fmt *)", "Bash(terraform validate *)"],
    "ask": ["Bash(terraform plan *)"],
    "deny": [
      "Bash(terraform apply *)",
      "Bash(terraform destroy *)",
      "Read(//**/*.tfstate)",
      "Read(//**/*.tfstate.*)"
    ]
  }
}
```

"Stop. A person applies the change" is guidance, and the `deny` entries support it. A Bash pattern compares the
text of a command, so `terraform -chdir=prod apply` would not match. The real protection is that developers'
credentials cannot change production.

**What stays the same:** the application rules begin with `apps/`, so none of them load. `security.md` does not
match `.tf` files, which is why the Terraform rule contains its own security requirements.

## What changes when a project is added

| File                       | Change                                    |
| -------------------------- | ----------------------------------------- |
| Root `CLAUDE.md`           | One row in the project table              |
| `.claude/rules/general.md` | None                                      |
| Existing project files     | None                                      |
| Existing rules             | None, if their patterns name a project    |
| New project's `CLAUDE.md`  | New                                       |
| New rule                   | Only for conventions about a type of file |
| `.claude/settings.json`    | Only for new commands or new dangers      |

If you must change an existing project's instructions to add a new one, an instruction was in the wrong place.

## Common mistakes

- **Adding project names to global instructions.** "Use React, except in the notification service" is a sign that
  the React instruction does not belong in the root file.
- **Broad patterns.** `**/*.ts` works until the second TypeScript project arrives.
- **Preparing for projects that do not exist.** `make validate` rejects a pattern that matches nothing. Add the
  rule together with the project.

The practical steps are in [Adding a new project](../guides/adding-a-new-project.md).
