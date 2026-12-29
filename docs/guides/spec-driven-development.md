# Spec-driven development with OpenSpec

How to turn a requirement into a reviewed specification, and let an agent build exactly that.

[OpenSpec](https://github.com/Fission-AI/OpenSpec) is a small command-line tool and a set of skills. It stores
requirements as Markdown in this repository, next to the code. This guide describes version 2.5.0.

## Why it improves generated code

An agent that receives one sentence must guess everything the sentence leaves out. You discover the guesses in the
diff, when they are expensive to change.

| Without a specification                               | With OpenSpec                                             |
| ----------------------------------------------------- | --------------------------------------------------------- |
| Requirements exist only in a conversation             | Requirements are files that any session or agent can read |
| You review the approach and the code at the same time | You review a short plan first, and then the code          |
| "Done" is an opinion                                  | "Done" means that every scenario has a passing test       |
| A long task loses its place when the context is full  | `tasks.md` records the progress                           |
| The reason for a behaviour is forgotten               | `openspec/specs/` says what the system does now           |

It does not replace the instructions in this repository. The two answer different questions:

| Question                       | Answered by                                      |
| ------------------------------ | ------------------------------------------------ |
| **What** should the system do? | `openspec/`                                      |
| **How** do we write code here? | `CLAUDE.md`, `.claude/rules/`, `.claude/skills/` |

## The folder

`openspec/` is created by the tool, and it must have this name and be in the repository root:

```text
openspec/
├── config.yaml                    Project constraints that are added to every plan
├── specs/<capability>/spec.md     What the system does now
└── changes/
    ├── <change-name>/             One planned or active change
    │   ├── proposal.md            Why, what, and what is out of scope
    │   ├── specs/…/spec.md        Requirements that are added, modified, or removed
    │   ├── design.md              Technical decisions and alternatives
    │   └── tasks.md               Steps, with checkboxes
    └── archive/                   Finished changes, with their date
```

Commit all of it. `openspec/specs/` is empty at first, and that is intended: OpenSpec recommends that you
[do not document existing code in advance](https://github.com/Fission-AI/OpenSpec/blob/main/docs/existing-projects.md).
Each finished change adds the part that it touched.

## When to use it

| Work                                                                          | Use                              |
| ----------------------------------------------------------------------------- | -------------------------------- |
| A feature that affects both applications                                      | OpenSpec                         |
| A feature with unclear requirements, or one that several people must agree on | OpenSpec, starting with explore  |
| A small, clear feature inside one application                                 | `/implement-feature`, or a skill |
| A bug fix, a refactoring, or documentation                                    | Work directly                    |

If a small feature changes behaviour that `openspec/specs/` already describes, use OpenSpec, so that the
specification stays true.

## The workflow

Type these in Claude Code, not in a terminal:

```text
/openspec-explore          Optional: think about the problem. Writes no code.
        │
/openspec-propose          Writes the proposal, specs, design, and tasks. Then stops.
        │
   YOU REVIEW THE PLAN     Change it with /openspec-update-change, or edit the files.
        │
/openspec-apply-change     Builds it task by task.
        │
   Pull request, merge     The plan and the code are reviewed together.
        │
/openspec-archive-change   Moves the requirements to openspec/specs/ and the change to archive/.
```

The published OpenSpec documentation still shows commands such as `/opsx:propose`. Version 2 replaced them with
the skills above.

### 1. Propose

Create a branch, and describe the requirement:

```text
/openspec-propose Let users filter the projects table by status (all, active, inactive). The backend should
do the filtering through an optional query parameter on the existing items endpoint, and calls without the
parameter must behave exactly as today. Out of scope: other filters, search, sorting, and remembering the filter.
```

You do not need to write a specification yourself. You do need to give a good direction:

- **The result**, from the point of view of a user
- **What must not change**
- **What is out of scope**
- **The cases you worry about**

If you have a ticket or a requirements document, paste the relevant part.

That prompt created `openspec/changes/filter-projects-by-status/` in this repository. The change is planned but not
built, so that you can try the next steps yourself. After you archive it, you find it in
`openspec/changes/archive/`. For the same reason, do not link to an active change from other documents.

### 2. Review the plan

This is the most valuable step, and the only one that nobody can do for you. Read in this order:

1. `proposal.md`: Is it the right problem? Is anything included that you did not ask for?
2. `specs/`: Would you be satisfied if the system did exactly this, and only this? **Which case is missing?**
3. `design.md`: Does it reuse what exists?
4. `tasks.md`: Does each task belong to a requirement?

A requirement is good if somebody who has never seen the code could test it:

| Weak                                            | Strong                                                                                      |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------- |
| The system SHALL handle invalid values properly | The API SHALL reject a `status` value other than `active` or `inactive` with a 422 response |
| The filter SHALL use a `useState` hook          | The control SHALL start at All when the page is opened                                      |

The second weak example describes code. That belongs in `design.md`.

To change the plan, say what is wrong:

```text
/openspec-update-change show the filter only on the Projects page, not on the overview
```

### 3. Apply

Start a new session, so that the agent works from the files and not from your earlier conversation:

```text
/openspec-apply-change filter-projects-by-status
```

The agent reads the plan and completes one task after the other. The conventions of each project load as usual
when it opens files. If it stops because the plan does not fit the code, update the plan first and then
continue. You can interrupt it: a later session continues at the first open task.

### 4. Review the result

```bash
make check
```

Then compare the result with the plan:

```text
/review Check that every scenario in openspec/changes/filter-projects-by-status has a test that proves it.
```

Ask reviewers of the pull request to read the proposal and the specs before the code.

### 5. Archive

After the pull request is merged, archive the change on a new branch, and commit the result:

```text
/openspec-archive-change filter-projects-by-status
```

The requirements are now in `openspec/specs/`. The next proposal reads them and describes only the difference.

## How this repository configures it

- **`openspec/config.yaml`** contains the constraints that a planner could miss, such as the generated contract, and
  rules for each kind of file, such as "Give each scenario a task for the automated test that proves it". It
  does not repeat conventions from `CLAUDE.md`.
- **The CLI is a development dependency**, so everybody uses the same version. The skills run plain `openspec`, so a
  `SessionStart` hook in `.claude/settings.json` puts `node_modules/.bin` on the `PATH` of Claude's shell. An
  instruction in `CLAUDE.md` alone was not reliable: in a test, one agent overlooked it and stopped. In your own
  terminal, use `npx openspec`.
- **The skills are in this repository** (`skillsScope: project`). OpenSpec would otherwise install them in your home
  directory, and your colleagues would not have them.
- **`make validate`** checks the structure of all changes and specs, also in CI.

Useful commands in a terminal:

```bash
npx openspec list
```

```bash
npx openspec show filter-projects-by-status
```

```bash
npx openspec validate --all --strict
```

### Update OpenSpec

Change the version in the root `package.json`, then:

```bash
npm install
```

```bash
npx openspec update
```

The second command rewrites the skills in `.agents/skills/`. Do not edit them by hand. Put your changes in
`openspec/config.yaml`.

### Windows

The entries `.claude/skills/openspec-*` are symbolic links to `.agents/skills/`. Git for Windows creates them only
if Developer Mode is on and `core.symlinks` is `true`. Otherwise the skills do not appear in Claude Code.

### Telemetry

OpenSpec collects anonymous usage data by default. To turn it off, set `OPENSPEC_TELEMETRY=0`, or run
`npx openspec config set telemetry.enabled false`. `make validate` and CI do not send any.

## Common mistakes

- **Approving a plan without reading it.** The agent then builds the wrong thing very precisely.
- **A change that is too large.** If you need "and also" to describe it, make two changes.
- **Specifying everything.** A specification for a corrected typing error costs more than it gives.
- **Changing the code but not the plan.** If you decide something new while building, update the artifacts.
- **Forgetting to archive.** Then `openspec/specs/` does not know the feature, and the next plan starts from a wrong
  description.
- **Relying on validation.** It checks the structure. It cannot tell whether a requirement is right.
