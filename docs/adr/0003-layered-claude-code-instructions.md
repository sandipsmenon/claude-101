# 0003. Layered Claude Code instructions

- Status: Accepted
- Date: 2026-12-28

## Context

Every loaded instruction uses context and competes for attention. Frontend conventions do not help with a
Python change. Claude Code adds instruction files together and does not resolve contradictions between them.

## Decision

We will put each instruction in the narrowest layer that covers it, and state it only once:

- root `CLAUDE.md` and `rules/general.md`: true for every task
- project `CLAUDE.md`: how a project is organized
- rules with `paths`: how a type of file is written
- skills: how a workflow is carried out
- agents: who works in a separate context, and with which limits
- `settings.json`, linters, and tests: whatever must hold without relying on the model

## Alternatives considered

- **One large root file.** Easy to find, but every session pays for all of it, and long files are followed
  less reliably.
- **Only project files, no rules.** Conventions that cross projects, such as testing, would be duplicated.
- **Let nearer files override.** Claude Code does not work that way, so it would only look as if it worked.

## Consequences

- A typical session starts with two short files.
- Authors must decide where an instruction belongs. The
  [strategies guide](../claude-code/instruction-strategies.md#choose-a-location) helps.
- `make validate` finds broken patterns, fields, and paths. It cannot find contradictions, so review must.
