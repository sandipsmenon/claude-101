# Agents guide

When to delegate work to a specialized agent, how to do it, and how to define your own.

Claude Code calls them subagents. The format is described in the
[official documentation](https://code.claude.com/docs/en/sub-agents).

## What an agent is

An agent is a separate Claude context with its own system prompt and its own set of tools. It receives a task,
works on it, and returns a report. Three facts explain most of its behaviour:

1. **It does not see your conversation.** It knows only the task it was given.
2. **It does see the repository's instructions.** The root `CLAUDE.md` loads, and project files and rules load
   when the agent touches files.
3. **Only its report returns.** The files it read and the output it saw do not fill your context.

## Agents in this repository

| Agent                 | Works in                   | Can edit                                             | Skill already loaded     |
| --------------------- | -------------------------- | ---------------------------------------------------- | ------------------------ |
| `frontend-specialist` | `apps/frontend/`           | Yes, only there                                      | `create-react-component` |
| `backend-specialist`  | `apps/backend/`            | Yes, there and the contract through `make contracts` | `add-api-endpoint`       |
| `test-engineer`       | Tests of both applications | Yes, only tests                                      | `write-tests`            |
| `code-reviewer`       | The change under review    | No Edit or Write tool                                | `code-review`            |

## Use an agent

Claude can delegate by itself, based on the description. To be certain, name the agent:

```text
Use the backend-specialist agent to add a severity field to items.
```

Or select it with `@`, for example `@agent-code-reviewer`. To run a whole session as an agent:

```bash
claude --agent frontend-specialist
```

A good task contains what the agent cannot know: the goal, decisions that were already made, and what to return.

```text
Use the frontend-specialist agent to add a status filter to the projects table. We decided to filter in the
browser, because there are never more than 50 projects. Return the files you changed and the test results.
```

## Delegate or not?

| Situation                                     | Recommendation                                            |
| --------------------------------------------- | --------------------------------------------------------- |
| A change of one or two files                  | Work directly                                             |
| A larger change inside one application        | Delegate to its specialist                                |
| A new endpoint with an interface              | Work directly, or delegate the backend, then the frontend |
| Independent changes in both applications      | Both specialists at the same time                         |
| A review of code written in this conversation | `code-reviewer`, because it has no attachment to it       |
| A task that needs many decisions from you     | Work directly                                             |

A new endpoint is not independent work: the frontend's types are generated from the backend. Delegate the
backend first and wait for it.

## Anatomy of an agent

```yaml
---
name: code-reviewer
description:
  Reviews a diff for correctness, security, and maintainability, and reports findings without
  editing. Use after finishing a change, before a commit or pull request, or when the user asks for a review.
tools: Read, Grep, Glob, Bash
skills:
  - code-review
color: purple
---
```

- **`description`** tells Claude when to delegate.
- **`tools`** is the list of permitted tools. Without it, the agent inherits all of them.
- **`skills`** loads the full text of the skills at the start.
- The text below is the system prompt. Here it always has the sections Role, Responsibilities, Project context,
  Tools, Boundaries, and Deliverables.

## How reliable are the boundaries?

| Boundary                                    | Enforced by     | Reliability                       |
| ------------------------------------------- | --------------- | --------------------------------- |
| The reviewer has no Edit tool               | `tools`         | Enforced                          |
| Nobody edits the generated contract by hand | `settings.json` | Enforced for file tools           |
| The frontend specialist edits only its app  | Instructions    | Guidance; check the diff          |
| The reviewer uses Bash only to read         | Instructions    | Guidance; permission prompts help |

If guidance is not enough, add a `PreToolUse` hook to the agent, or run it in its own copy of the repository with
`isolation: worktree`.

## Agents, skills, and commands together

`/review` combines three mechanisms, and each has one job:

```text
/review                     Command: sets the scope and checks the findings
  └─ code-reviewer          Agent: independent context without Edit
       └─ code-review       Skill: steps, checklist, and output format
```

The workflow exists only in the skill. You can run it in your conversation with `/code-review`, or separately
with `/review`, and maintain it once.

## Define a new agent

1. Name the reason: scope, independence, or context. Without one, write a skill instead.
2. Create `.claude/agents/<name>.md`, and permit only the tools it needs.
3. Say what it must do when the task leaves its area. "Stop and report" prevents improvised solutions.
4. Define the report, because it is the only thing you will see.
5. Run `make validate`, then delegate a real task and read the diff.

## Common mistakes

- **An agent for each technology.** Claude already knows React. The boundaries and the project knowledge are
  what an agent adds.
- **An incomplete task.** "Fix the problem we discussed" means nothing to an agent.
- **Copying conventions into the agent.** It loads `CLAUDE.md` itself.
- **Trusting the report without checking.** Read the diff and run the tests.
