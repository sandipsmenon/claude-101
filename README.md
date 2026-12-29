# AI Engineering Monorepo Playbook

A runnable template that shows how to guide Claude Code across a multi-project repository, using layered
instructions, path-specific rules, skills, agents, and commands.

It contains a small React dashboard and a FastAPI backend. They are real and tested, but deliberately
simple, because their job is to give the instructions something real to govern.

## Quick start

You need Node.js 22.22.2+ (or 24.15+), Python 3.12+, and Git. On macOS and Linux:

```bash
make install
```

```bash
make dev
```

On Windows, in PowerShell:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/setup.ps1
npm run dev
```

Then open <http://localhost:5173> for the dashboard, or <http://localhost:8000/docs> for the API
documentation. [Local development](docs/guides/local-development.md) covers details and problems.

## See the instructions work

Open Claude Code in the repository root and try these:

| Type this                                                 | What it shows                                                |
| --------------------------------------------------------- | ------------------------------------------------------------ |
| `/context all`                                            | Only the root `CLAUDE.md` and `general.md` are loaded so far |
| `Read apps/frontend/src/App.tsx`, then `/context all`     | The frontend's `CLAUDE.md` and matching rules have joined    |
| `/explain-architecture how the items table gets its data` | A command with an argument                                   |
| `/create-react-component CopyButton copies the response`  | A skill that follows this repository's conventions           |
| `/openspec-propose <a new requirement>`                   | A reviewed specification before any code is written          |
| `/review`                                                 | A command that delegates to an agent with its own context    |

[AI development scenarios](docs/examples/ai-development-scenarios.md) walks through seven complete tasks.

## How the instructions are layered

```text
CLAUDE.md                        Always loaded: map, boundaries, commands, principles
.claude/rules/general.md         Always loaded: working agreements
│
├── apps/frontend/CLAUDE.md      Loaded when Claude works in apps/frontend
├── apps/backend/CLAUDE.md       Loaded when Claude works in apps/backend
├── .claude/rules/*.md           Loaded when Claude touches a file that matches `paths`
│
├── .claude/skills/              Loaded when a task matches, or when you type /name
├── .claude/commands/            Loaded when you type /name, or when Claude chooses it
└── .claude/agents/              Run in a separate context when work is delegated

.claude/settings.json            Enforced permissions. Everything above is guidance.
```

These files add to each other. A nearer `CLAUDE.md` does **not** replace the one above it.
[Instruction hierarchy](docs/claude-code/instruction-hierarchy.md) explains the consequences.

## Repository structure

```text
├── CLAUDE.md               Repository-wide instructions
├── .claude/                Rules, skills, agents, commands, settings
├── apps/
│   ├── frontend/           React, TypeScript, Vite, Tailwind CSS, TanStack Query
│   └── backend/            Python, FastAPI, Pydantic
├── packages/
│   ├── api-contracts/      OpenAPI document and the TypeScript types generated from it
│   └── shared-config/      Prettier and TypeScript configuration
├── openspec/               Feature specs and planned changes
├── docs/                   Architecture, guides, Claude Code, examples, decisions
├── scripts/                Setup and validation
└── .github/workflows/      One workflow per application, plus repository checks
```

## Commands

| Command          | Purpose                                                |
| ---------------- | ------------------------------------------------------ |
| `make install`   | Install all dependencies and create `.env`             |
| `make dev`       | Run both applications                                  |
| `make frontend`  | Run only the frontend                                  |
| `make backend`   | Run only the backend                                   |
| `make test`      | Run every test                                         |
| `make lint`      | Check linting, types, and formatting                   |
| `make format`    | Format the code and apply safe fixes                   |
| `make contracts` | Regenerate the API contract and types                  |
| `make validate`  | Check instructions, documentation links, and structure |
| `make check`     | Run everything that CI runs                            |
| `make clean`     | Delete build output and caches                         |
| `make docker-up` | Run both applications in containers                    |

Run `make help` for the full list. Each target wraps a script in the root `package.json`, so Windows users
without `make` can use `npm run dev`, `npm run test`, and so on.

## API

| Endpoint                             | Returns                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| `GET /api/v1/health`                 | Service status, name, and version                                              |
| `GET /api/v1/dashboard`              | Title, description, and headline metrics                                       |
| `GET /api/v1/items`                  | The applications in this repository                                            |
| `GET /api/v1/hosts`                  | The hosts that run them, by urgency. Optional filters: `environment`, `status` |
| `GET /api/v1/hosts/{host_id}/impact` | Which projects stay available without the host                                 |

All responses are deterministic stubs. There is no database.

## Documentation

**Claude Code**

- [Instruction strategies](docs/claude-code/instruction-strategies.md): six approaches, and when to use each
- [Instruction hierarchy](docs/claude-code/instruction-hierarchy.md): what loads, when, and what happens in a conflict
- [Path-specific rules](docs/claude-code/path-specific-rules.md): glob patterns and their scope
- [Skills and commands guide](docs/claude-code/skills-guide.md)
- [Agents guide](docs/claude-code/agents-guide.md)
- [Instructions for multiple projects](docs/claude-code/multi-project-instructions.md): four stacks, one repository

**Guides**

- [Spec-driven development](docs/guides/spec-driven-development.md): plan a feature with OpenSpec before an agent builds it
- [Local development](docs/guides/local-development.md)
- [Testing](docs/guides/testing.md)
- [Adding a new project](docs/guides/adding-a-new-project.md)
- [Adapting an existing codebase](docs/guides/adapting-an-existing-codebase.md)

**Reference**

- [Architecture overview](docs/architecture/overview.md) and [monorepo structure](docs/architecture/monorepo-structure.md)
- [Instruction examples](docs/examples/instruction-examples.md) and [AI development scenarios](docs/examples/ai-development-scenarios.md)
- [Architecture decisions](docs/adr/README.md)
- [Contributing](CONTRIBUTING.md)

## Use this as a template

1. Copy the repository. Change `name` in `package.json` and the project table in `CLAUDE.md`.
2. Run `make install` and `make check` to confirm that everything works before you change it.
3. Replace the sample applications one at a time, updating each project's `CLAUDE.md` with it.
4. Delete the skills and agents that your team does not use. Unused instructions still cost context.

For a repository that already has code, follow
[Adapting an existing codebase](docs/guides/adapting-an-existing-codebase.md).
