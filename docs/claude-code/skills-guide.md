# Skills and commands guide

How to use, write, and maintain the reusable workflows in this repository.

The format is described in the [official documentation](https://code.claude.com/docs/en/skills).

## Skills in this repository

| Skill                    | Use it to                                          | Supporting files                     |
| ------------------------ | -------------------------------------------------- | ------------------------------------ |
| `create-react-component` | Add a tested component to the dashboard            | Component, panel, and test templates |
| `create-python-api`      | Add a new resource to the API                      | Schema, service, and route templates |
| `add-api-endpoint`       | Add an endpoint to a resource, up to the interface | —                                    |
| `write-tests`            | Test existing code or reproduce a bug              | Test patterns                        |
| `code-review`            | Review a change                                    | Checklist                            |
| `documentation`          | Write or correct documentation                     | ADR template                         |
| `refactor-code`          | Improve structure without changing behaviour       | —                                    |

The `openspec-*` skills come from OpenSpec and are updated by its tool. See
[Spec-driven development](../guides/spec-driven-development.md).

## Use a skill

**Let Claude choose.** Describe the task. Claude compares it with the descriptions:

```text
We need an API for deployments: id, project, environment, status.
```

**Call it yourself.** Type its name and the arguments:

```text
/create-python-api deployments returns id, project, environment, and status
```

Calling it is more reliable when several skills are similar, or when you want exactly this workflow.

## Anatomy of a skill

```text
.claude/skills/create-react-component/
├── SKILL.md                         Instructions, loaded when the skill is used
└── templates/                       Opened only when a step needs them
    ├── Component.tsx.template
    ├── Component.test.tsx.template
    └── Panel.tsx.template
```

```yaml
---
name: create-react-component
description:
  Create a reusable React component with tests in apps/frontend. Use when the user asks for a
  new UI component, panel, or widget in the dashboard. Not for new pages or API calls alone.
argument-hint: '<ComponentName> <what it should show or do>'
---
```

- **`description`** decides whether Claude finds the skill. Say what it does, when to use it, and when not to.
  Put the important words first.
- **`argument-hint`** appears while you type the command.
- **`$ARGUMENTS`** in the text is replaced by what you typed after the name.

Every skill here has the same sections: Purpose, When to use, Prerequisites, Steps, Repository conventions,
Validation, Expected output, and Example. That is a convention of this repository, not a requirement of Claude
Code. `make validate` checks it.

## Commands

Files in `.claude/commands/` also become slash commands:

| Command                 | Example                                  | Effect                                    |
| ----------------------- | ---------------------------------------- | ----------------------------------------- |
| `/review`               | `/review apps/backend`                   | Delegates to the `code-reviewer` agent    |
| `/test`                 | `/test` or `/test frontend`              | Runs the tests that match your changes    |
| `/implement-feature`    | `/implement-feature show the item count` | Builds a small feature, from plan to docs |
| `/explain-architecture` | `/explain-architecture the API contract` | Explains with references to the code      |

Custom commands have been merged into skills. The files continue to work and accept the same frontmatter,
except `name` and `paths`. The differences:

|                      | Command                      | Skill                            |
| -------------------- | ---------------------------- | -------------------------------- |
| Location             | `.claude/commands/<name>.md` | `.claude/skills/<name>/SKILL.md` |
| Supporting files     | No                           | Yes                              |
| If both share a name | Hidden                       | Used                             |

For new work, prefer a skill. This repository keeps four commands because many teams have some, and because a
short prompt that only starts other work does not need a directory.

Two features used by the commands are worth knowing:

- **Live context.** A line that starts with an exclamation mark and a command in backticks runs before Claude
  sees the prompt. `/review` and `/test` use it to insert the output of `git status --short`. If such a command
  fails, the whole invocation stops, so choose commands that always succeed.
- **`disable-model-invocation: true`.** Only you can start `/implement-feature`. Use it for anything with large
  effects, such as a deployment.

`allowed-tools` in a command lets Claude use the listed tools without asking while the command runs. It does not
forbid the others. To forbid something, use `disallowed-tools` or a `deny` permission.

## Write a skill

1. Do the task once with Claude, and note each correction you make.
2. Create `.claude/skills/<name>/SKILL.md`. Turn the corrections into steps.
3. Name real files as examples. "Model: `DataTable.tsx`" is better than a paragraph about style.
4. End with commands that prove the result.
5. Move long material to files beside it, and say in the text when to open them. Keep `SKILL.md` below 500
   lines.
6. Run `make validate`.
7. Test it twice in a new session: call it by name, and describe the task without the name.

## Common mistakes

- **A vague description.** "Helps with components" does not tell Claude when to use it.
- **Similar skills without a boundary.** `create-python-api` and `add-api-endpoint` each name the other one.
- **Repeating the conventions.** Rules load when files are touched. A skill should mention only what goes wrong
  in this workflow.
- **Side effects by surprise.** Claude can start a skill itself. For deployments or messages, set
  `disable-model-invocation: true`.
- **Reusing a built-in name by accident.** This repository's `code-review` replaces the skill of the same name
  that comes with Claude Code. That is intended here, but choose another name if you want both.
