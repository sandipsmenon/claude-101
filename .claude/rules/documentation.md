---
description: Conventions for Markdown documentation
paths:
  - 'docs/**/*.md'
  - '**/README.md'
  - 'CONTRIBUTING.md'
---

# Documentation conventions

- Start with one sentence that says what the reader will learn or be able to do.
- Use sentence case headings and one `#` heading per file.
- Take every example from this repository, and run every command before you document it.
- Label anything that does not exist here as **Hypothetical**.
- Give code fences a language. Use `bash` for commands and leave out the `$` prompt.
- Use relative links between files in the repository. `make validate` checks that they resolve.
- Explain a fact in one document and link to it from the others.
- Describe Claude Code behaviour from the official documentation, not from memory, and link to the
  page. Behaviour changes between versions.
- Number ADRs in sequence and never rewrite an accepted one. Supersede it with a new ADR.
