---
description: Explain how this monorepo, or one part of it, works
argument-hint: '[area or question]'
allowed-tools: Read, Grep, Glob
---

Explain the architecture to an engineer who is new to this repository.

Focus: $ARGUMENTS

If no focus is given, explain the whole repository.

1. Read `docs/architecture/overview.md`, then confirm it against the code. The code wins. Point out any
   difference.
2. Begin with the answer in two or three sentences.
3. Trace one real request or decision through the files, with `path:line` references.
4. Explain why the boundaries are where they are. Cite the relevant ADR in `docs/adr/`.
5. End with the two or three files to read next.

Do not change any file.
