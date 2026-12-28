# Instruction hierarchy

Which instructions Claude Code loads, when it loads them, and what happens when they disagree.

The facts come from the official documentation on
[memory](https://code.claude.com/docs/en/memory) and [settings](https://code.claude.com/docs/en/settings). The
[observed results](#observed-in-this-repository) come from this repository, with Claude Code 2.1.358. Behaviour
can change, so verify it with the tools [below](#check-what-is-loaded).

## "Nearest" does not mean "instead"

A common explanation is that Claude Code uses the nearest `CLAUDE.md`. That is only half correct:

- **Correct:** the location decides _whether_ a file is loaded. Working in `apps/backend/` loads
  `apps/backend/CLAUDE.md`, and not the frontend's.
- **Incorrect:** the nearest file _replaces_ the others. All loaded files are joined together. While you edit
  the backend, the root file still applies in full.

So a project file should add to the root file, never contradict it.

## When each file loads

| File                                            | Loads                                                          |
| ----------------------------------------------- | -------------------------------------------------------------- |
| Managed policy, set by an organization          | At start                                                       |
| `~/.claude/CLAUDE.md` and `~/.claude/rules/`    | At start, for all your projects; rules with `paths` on a match |
| `CLAUDE.md` in the start directory and above it | At start                                                       |
| `CLAUDE.local.md` beside a `CLAUDE.md`          | Together with that file, directly after it                     |
| `.claude/rules/*.md` without `paths`            | At start                                                       |
| `.claude/rules/*.md` with `paths`               | When Claude reads, writes, or edits a matching file            |
| `CLAUDE.md` in a directory below the start      | When Claude first works with a file in that directory          |
| Skills and commands                             | Description at start, content when used                        |
| Agents                                          | Description at start, instructions only inside the agent       |

A file that is in none of these places is **not** loaded. Claude does not see `docs/architecture/overview.md`
or `CONTRIBUTING.md` until it opens them, or an instruction tells it to. A line with `@path/to/file.md` in a
`CLAUDE.md` does load another file, but at start, so it saves no context.

## Observed in this repository

These results were recorded with an [`InstructionsLoaded` hook](#log-every-load):

| Session                                        | Loaded at start                                      | Loaded after reading the file                                       |
| ---------------------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------- |
| Root, nothing read                             | `CLAUDE.md`, `general.md`                            | —                                                                   |
| Root, reads `apps/frontend/src/App.tsx`        | `CLAUDE.md`, `general.md`                            | `apps/frontend/CLAUDE.md`, `frontend.md`, `security.md`             |
| Root, reads `apps/backend/tests/test_items.py` | `CLAUDE.md`, `general.md`                            | `apps/backend/CLAUDE.md`, `backend.md`, `testing.md`, `security.md` |
| Root, reads `README.md`                        | `CLAUDE.md`, `general.md`                            | `documentation.md`                                                  |
| `apps/frontend`, reads `src/App.tsx`           | `CLAUDE.md`, `apps/frontend/CLAUDE.md`, `general.md` | `frontend.md`, `security.md`                                        |

Three things are worth noticing:

- Several rules can match one file. They all load.
- The frontend's instructions never load during backend work.
- Starting in a project directory loads that project's file immediately.

## Start in the repository root

Rules, skills, and agents from the root were also available in a session that started in `apps/frontend`. The
permissions were not: that session did not apply the root's `.claude/settings.json`, so the protection of
generated files was missing. The root is also the only place where files of other projects can be read without
an extra permission prompt.

## Conflicts

There is an order, but no override. Files are joined from the outermost directory to the innermost, so nearer
instructions come later. The documentation nevertheless warns that Claude may choose arbitrarily between
instructions that contradict each other.

Suppose the root file said "Use two-space indentation" and the backend's said "Use four-space indentation". Fix
it by asking which statement is too broad:

| Poor solution                              | Better solution                                                       |
| ------------------------------------------ | --------------------------------------------------------------------- |
| Add "This overrides the root file" to one  | Remove the statement from the root, because it is not true everywhere |
| Repeat the backend's version more strongly | Let the formatter decide, and delete both                             |

What you type in the conversation is also an instruction, and usually the clearest one. It does not last,
though: a long conversation is compacted. Afterwards the root `CLAUDE.md` is read again, while project files and
path-specific rules return when Claude next touches a matching file. Anything that should last belongs in a
file.

## Settings are different

`.claude/settings.json` does have real precedence, and Claude Code itself applies it:

1. Managed settings
2. Command-line options
3. `.claude/settings.local.json`, personal
4. `.claude/settings.json`, shared
5. `~/.claude/settings.json`, personal for all projects

Lists such as `permissions.allow` are combined instead. Among permissions, `deny` is checked first, then `ask`,
then `allow`, so an `allow` entry cannot make an exception to a `deny` entry. That is why this repository
denies `.env`, `.env.local`, and `.env.*.local` separately: denying `.env.*` would also hide `.env.example`.

| Need                                   | Instruction | Settings, hooks, linters |
| -------------------------------------- | ----------- | ------------------------ |
| Explain a convention or a preference   | Yes         | No                       |
| Guide a decision                       | Yes         | No                       |
| Guarantee that something never happens | No          | Yes                      |

Permissions have limits too. A `deny` entry for reading covers Claude's file tools and the shell commands it
recognizes, but not every program that could open the file. Keep real secrets off development computers.

Shared `allow` entries take effect only after you accept the trust dialog for the repository. `deny` and `ask`
entries apply immediately.

## Check what is loaded

| Tool                   | Shows                                                   |
| ---------------------- | ------------------------------------------------------- |
| `/context all`         | Loaded files and their share of the context             |
| `/memory`              | Instruction files, which you can open and edit          |
| `/doctor prompt-audit` | Instructions that are outdated or contradict each other |
| `claude --debug`       | Errors in frontmatter, which are otherwise silent       |

### Log every load

Add this to your personal `.claude/settings.local.json` to record each file and the reason:

```json
{
  "hooks": {
    "InstructionsLoaded": [
      {
        "hooks": [{ "type": "command", "command": "cat >> /tmp/instructions.jsonl" }]
      }
    ]
  }
}
```

Each entry contains `file_path`, `load_reason` (for example `session_start`, `nested_traversal`, or
`path_glob_match`), and the file that caused it.

## Common mistakes

- Creating `docs/ai-guidelines.md` and expecting Claude to know it.
- Assuming a project file can switch off a root instruction.
- Using `@` imports to make the root file smaller. The imported text is loaded anyway.
- Changing instructions and testing them in the same session. Start a new one.
