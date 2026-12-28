---
name: code-review
description: Review changes in this repository for correctness, security, maintainability, and compliance with its instructions. Use when asked to review a diff, branch, file, or pull request.
argument-hint: '[branch, commit range, or path]'
---

# Review code

## Purpose

Find the problems in a change that would hurt users or maintainers, and report each with evidence.

## When to use

- Before a commit or pull request.
- When the user asks for an opinion on a branch, commit, or file.

To review without filling the conversation, use `/review`. It runs this skill in the `code-reviewer`
agent.

## Prerequisites

- A scope. By default, that is all uncommitted changes, including untracked files.
- The purpose of the change. Without it, you cannot tell a bug from a decision.

Scope: $ARGUMENTS

## Steps

1. **Collect the change.** Use `git status --short` and `git diff HEAD`, or `git diff <base>...` for a
   branch. Read untracked files directly, because a diff omits them.
2. **Load the applicable instructions**: the `CLAUDE.md` of each project touched, and the rules whose
   `paths` match.
3. **Read the whole of each changed file**, not only the changed lines. Search for callers of anything
   whose behaviour changed.
4. **Work through [references/checklist.md](references/checklist.md)** for the areas touched.
5. **Try to disprove each finding.** Name the input or state that causes the failure, and trace it
   through the code. Drop the finding if you cannot.
6. **Run the relevant tests.** Note changed behaviour that no test covers.

## Repository conventions

- Tools already report style and types. Do not repeat them.
- A broken instruction is a finding only if you can quote the instruction.
- Hand-edited files in `packages/api-contracts/` are always a finding.

## Validation

Before reporting, confirm that every finding has a real `path:line`, a concrete failure, and a fix. Check
that you changed no files with `git status --short`.

## Expected output

```markdown
## Must fix

- `path/to/file.py:42` **Short title.** What goes wrong, and for which input. Fix: what to change.

## Should fix

## Optional

## Verdict

Ready | Ready after the fixes above. Checked: the areas you covered.
```

Leave out empty sections. If there are no findings, say so, and say what you checked.

## Example

```text
/code-review main
```

Reviews every commit on the current branch that is not on `main`.
