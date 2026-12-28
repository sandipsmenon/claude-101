# Instruction strategies

Six ways to structure instructions for Claude Code, what each one costs, and how this repository combines
them.

| Strategy                                                          | Loads                              | Best for                           |
| ----------------------------------------------------------------- | ---------------------------------- | ---------------------------------- |
| [A. Single root file](#strategy-a-single-root-file)               | Every session                      | One project, one stack             |
| [B. Root plus project files](#strategy-b-root-plus-project-files) | When Claude works in the directory | Several projects                   |
| [C. Path-specific rules](#strategy-c-path-specific-rules)         | When a matching file is touched    | Conventions that follow file types |
| [D. Reusable skills](#strategy-d-reusable-skills)                 | When the task matches              | Workflows with several steps       |
| [E. Specialized agents](#strategy-e-specialized-agents)           | In a separate context              | Isolated or verbose work           |
| [F. Hierarchy and conflicts](#strategy-f-hierarchy-and-conflicts) | —                                  | Keeping A to E consistent          |

They build on each other. Start with A, and add the next one when you feel the problem it solves.

## Strategy A: Single root file

One `CLAUDE.md` at the root, containing everything.

**Sufficient when** the repository has one stack, the file stays below about 100 lines, and nearly every line
matters for nearly every task. A library or a single service is a good example.

```markdown
# Invoice parser

Python library that turns PDF invoices into typed records.

- `make test` runs everything. `tests/fixtures/` contains real, anonymized invoices.
- Parsers are pure functions: bytes in, `Invoice` out. No file access.
- A new supplier format needs a fixture and a test before its parser.
```

**Outgrown when** you write headings such as "For the frontend". Claude Code's documentation recommends
[fewer than 200 lines per file](https://code.claude.com/docs/en/memory), because long files use more context
and are followed less reliably.

## Strategy B: Root plus project files

The root file holds what is true everywhere, and each project has its own.

```text
CLAUDE.md                 Map, boundaries, commands, principles
apps/frontend/CLAUDE.md   Layers, state, styling, accessibility
apps/backend/CLAUDE.md    Layers, routes, schemas, errors
```

A session that starts in the root loads only the root file. Reading `apps/backend/app/main.py` then adds the
backend's file. The frontend's file stays out, unless the task goes there.

**The test for the root file:** does this sentence help someone who works only on the other project? If not, move
it.

## Strategy C: Path-specific rules

Files in `.claude/rules/` with a `paths` list. They fit conventions that a directory cannot express:

- `testing.md` applies to tests in both applications.
- `security.md` applies to application code, Dockerfiles, and workflows.
- `documentation.md` applies to every README, wherever it is.

A rule **without** `paths` loads in every session, just like the root `CLAUDE.md`. Moving text into rules
without `paths` organizes it, but saves no context. See [Path-specific rules](path-specific-rules.md).

**Project file or rule?** Use the project's `CLAUDE.md` to explain how the project is organized, and a rule to say
how a kind of file is written.

## Strategy D: Reusable skills

A skill is a directory with a `SKILL.md`. Only its name and description are present in every session. The
content loads when it is used, so a skill can afford detail, templates, and references.

`add-api-endpoint` shows why this is not a rule. It is a sequence with an order that matters: schema, service,
route, tests, contract, frontend. Nobody needs it while fixing a CSS problem. See the
[skills guide](skills-guide.md).

**The test:** facts and conventions belong in `CLAUDE.md` or a rule. If you would write "first … then … finally
…", it is a skill.

## Strategy E: Specialized agents

An agent works in its own context, with its own system prompt and tools, and returns only a report.

| Reason to delegate         | Example here                                                    |
| -------------------------- | --------------------------------------------------------------- |
| Limit the scope            | `frontend-specialist` stops when it needs a new endpoint        |
| Get an independent opinion | `code-reviewer` has not seen the reasoning that led to the code |
| Protect the main context   | `test-engineer` reads long test output and returns a summary    |

Delegation has a price: the agent does not know the conversation and has to read the files again. For a small
edit, work directly. See the [agents guide](agents-guide.md).

## Strategy F: Hierarchy and conflicts

Claude Code adds instruction files together. It does not calculate a winner. If two of them contradict each
other, Claude may follow either one. So the solution is not a precedence rule but the absence of
contradictions.

This repository uses four habits:

1. **One fact, one place.** Other files refer to it. The root file says that conventions are in
   `apps/backend/CLAUDE.md`; it does not summarize them.
2. **Separate subjects.** The root file never mentions React. The project files never describe Git.
3. **Exceptions are explicit.** Do not state the opposite in a nearer file and hope that it wins. Write the
   relationship down:

   ```markdown
   Exception to the repository rule "explicit types at every boundary": files in `notebooks/` may omit
   types.
   ```

4. **What must hold is enforced.** Generated files are protected by a `deny` entry, not only by a sentence.

[Instruction hierarchy](instruction-hierarchy.md) describes the loading order in detail.

## Choose a location

```text
Must it hold even if Claude overlooks it?
└─ yes ─► settings.json permission, hook, linter, or test
└─ no
   Is it a workflow with ordered steps?
   └─ yes ─► skill
   └─ no
      Is it true for every task in the repository?
      └─ yes ─► root CLAUDE.md
      └─ no
         Does it belong to one directory?
         └─ yes ─► CLAUDE.md in that directory
         └─ no ──► rule with `paths`

Should the work happen in a separate context? ─► agent, which can use all of the above
```

## Common mistakes

- Starting with all six. Each file needs maintenance, and an outdated instruction does harm.
- Writing advice that Claude follows anyway, such as "write clean code".
- Repeating an important instruction in three places. The copies change separately and then disagree.
- Using capital letters and "IMPORTANT" everywhere. If everything is emphasized, nothing is.
