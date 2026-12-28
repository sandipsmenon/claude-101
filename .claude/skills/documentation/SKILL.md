---
name: documentation
description: Write or update documentation in docs/, a README, or an ADR, and verify it against the code. Use when the user asks for docs, or when a change makes existing docs wrong.
argument-hint: '<topic, file, or decision>'
---

# Write documentation

## Purpose

Produce documentation that is correct today, easy to find, and explained in only one place.

## When to use

- The user asks for a guide, reference, README, or architecture decision record (ADR).
- A change affected structure, commands, configuration, or data flow.

Do not document what the code already says clearly.

## Prerequisites

- The reader, and what they need to do.
- The source of truth: code, configuration, or official documentation.

Topic: $ARGUMENTS

## Steps

1. **Search first.** Look for the topic in `docs/` and the READMEs. Update an existing document rather
   than writing a second one.
2. **Choose the location.**

   | Content                           | Location             |
   | --------------------------------- | -------------------- |
   | How the system is built           | `docs/architecture/` |
   | How to do a task                  | `docs/guides/`       |
   | How Claude Code features are used | `docs/claude-code/`  |
   | Worked examples                   | `docs/examples/`     |
   | Why a decision was made           | `docs/adr/`          |

3. **Collect facts from the source.** Open every file you mention. Run every command you include.
4. **Write.** Begin with the outcome for the reader, then the common path, then details and mistakes.
   For an ADR, start from [references/adr-template.md](references/adr-template.md).
5. **Link it** from the table in `README.md` and from related documents.
6. **Search for contradictions.** Look for old names, paths, and commands in the other documents.

## Repository conventions

`.claude/rules/documentation.md` loads when you open a file in `docs/` or a README. It covers headings,
code fences, links, and labels for hypothetical examples.

## Validation

```bash
make format
make validate
```

`make validate` checks relative links. It cannot check whether a statement is true, so step 3 matters.

## Expected output

- the new or updated document, linked from where readers will look
- corrections to other documents that the change made wrong
- a note of any statement you could not verify

## Example

```text
/documentation ADR for generating TypeScript types from the OpenAPI contract
```
