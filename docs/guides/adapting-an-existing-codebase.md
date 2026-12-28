# Adapting an existing codebase

How to bring these practices to a repository that already has code, in small steps that each pay off.

Do not copy the whole `.claude/` directory. The instructions describe this repository, and a wrong instruction
is worse than none.

## Step 1: Write a small root file

Run `/init` in Claude Code for a first draft, then reduce it to:

- one sentence on what the repository is
- a table of projects
- the commands that build, test, and lint
- the facts that surprise new team members

Aim for less than 100 lines. Work this way for a week.

## Step 2: Collect real corrections

Each time you correct Claude, note the correction and the file. Those notes are your specification. Typical
results:

| Correction                                       | Where it belongs                        |
| ------------------------------------------------ | --------------------------------------- |
| "We use pnpm, not npm"                           | Root `CLAUDE.md`                        |
| "Billing never calls the database directly"      | `CLAUDE.md` in the billing directory    |
| "Migrations must be reversible"                  | Rule with `paths: ['**/migrations/**']` |
| "You forgot the changelog and the version again" | A `release` skill                       |
| "Never touch the production config"              | A `deny` entry in `settings.json`       |
| "Wrong import order"                             | The linter, not an instruction          |

## Step 3: Split by project

When the root file contains sections that apply to only one directory, move them to a `CLAUDE.md` there. For a
legacy area, say which style to follow, because the code itself gives mixed signals:

```markdown
# Orders (legacy)

New code goes in `v2/`. Do not extend `OrderManager`: it is being removed. Copy the style of
`v2/refunds.py`, not of the files around it.
```

## Step 4: Add rules and skills

Add a rule for conventions that follow file types across directories. Add a skill for a workflow that people
explain repeatedly. Start with one or two, and build them from a task that went well.

## Step 5: Enforce what matters

Instructions are guidance. For anything that must never happen, use permissions, hooks, linters, tests, or CI.

## Step 6: Validate and maintain

- Copy `scripts/validate-instructions.mjs` and adapt it. It finds globs and paths that stopped matching.
- Name an owner for the instructions, and review them each quarter. Delete what no longer prevents a mistake.

## In a large monorepo

- Teams own the `CLAUDE.md` and `.claude/` of their own directories. Nested rules and skills load on demand.
- Use `claudeMdExcludes` in your settings to skip files from other teams:

  ```json
  { "claudeMdExcludes": ["**/apps/legacy-portal/CLAUDE.md"] }
  ```

- If you use several AI tools, keep shared text in `AGENTS.md` and import it with a line that contains only
  `@AGENTS.md` in `CLAUDE.md`.

## Common mistakes

- Documenting how the team wishes the code looked. Claude then fights the existing code. Describe what is
  true, and name the target where it differs.
- Copying a long style guide. Link to it, and include only the rules that are broken in practice.
- Introducing everything at once, so that nobody knows which instruction helped.
