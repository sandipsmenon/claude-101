---
description: Review the current changes with the code-reviewer agent
argument-hint: '[file, directory, or branch to compare with]'
allowed-tools: Bash(git status *), Bash(git diff *), Bash(git log *)
---

Review the changes in this repository.

Scope requested by the user: $ARGUMENTS

If no scope is given, review all uncommitted changes, including untracked files.

Changed files at the moment:

!`git status --short`

1. If there is nothing to review in that scope, say so and stop.
2. Delegate to the `code-reviewer` agent. Give it the scope and one sentence on the purpose of the
   change, taken from this conversation. It cannot see the conversation itself.
3. Check each finding against the code before you repeat it. Drop any that is wrong.
4. Present the findings, most severe first. Do not fix anything until the user chooses what to fix.
