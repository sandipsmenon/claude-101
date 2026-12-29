# Monorepo structure

What each directory is for, what may depend on what, and where a new file belongs.

## Directories

```text
.
├── CLAUDE.md                     Repository-wide instructions
├── Makefile, package.json        Commands; the Makefile wraps the npm scripts
├── .claude/
│   ├── settings.json             Shared permissions
│   ├── rules/                    Conventions, most of them limited to certain paths
│   ├── skills/<name>/SKILL.md    Workflows, with templates and references beside them
│   ├── agents/                   Specialists with their own context
│   └── commands/                 Prompts that start with /
├── apps/
│   ├── frontend/
│   │   ├── CLAUDE.md             Frontend conventions
│   │   └── src/                  components, pages, hooks, services, types, utils, tests
│   └── backend/
│       ├── CLAUDE.md             Backend conventions
│       ├── app/                  api, services, schemas, core
│       ├── app/tests/            Unit tests, without HTTP
│       ├── tests/                HTTP tests
│       └── scripts/              Developer tools
├── packages/
│   ├── api-contracts/            Generated API types
│   └── shared-config/            Prettier and TypeScript settings
├── openspec/
│   ├── config.yaml               Constraints for every plan
│   ├── specs/                    What the system does now
│   └── changes/                  Planned, active, and archived changes
├── .agents/skills/               Skills written by OpenSpec, linked from .claude/skills/
├── docs/
├── scripts/                      Setup and validation for the whole repository
└── .github/workflows/
```

## Dependency rules

```text
apps/frontend ──► packages/api-contracts ◄── generated from ── apps/backend
      └─────────► packages/shared-config
```

- An application never imports from another application.
- A package never imports from an application.
- The backend is not an npm workspace. It has its own virtual environment in `apps/backend/.venv`.

## Where does it go?

| You are adding                       | Location                                |
| ------------------------------------ | --------------------------------------- |
| Something that runs or deploys alone | A new directory in `apps/`              |
| Code or config used by two projects  | A package in `packages/`                |
| Code that might be shared one day    | The application that needs it now       |
| A script for the whole repository    | `scripts/`                              |
| A script for one project             | That project                            |
| Requirements for a larger feature    | A change in `openspec/changes/`         |
| An instruction for one project       | That project's `CLAUDE.md`              |
| An instruction for one type of file  | A rule in `.claude/rules/` with `paths` |

## Tooling

- **npm workspaces** link the frontend and the packages. A single `package-lock.json` pins all versions.
- **`scripts/backend-python.mjs`** runs the backend's Python on every operating system, so the root npm
  scripts work the same on Windows.
- **CI** has one workflow per application, limited by path, so a backend change does not run frontend tests.
  A change to a shared package runs both. `repository-ci.yml` always runs, because any change can make a
  document or an instruction wrong.

## Common mistakes

- Creating a package for one consumer. Wait until a second project needs it.
- Copying an API type into the frontend. Regenerate the contract instead.
- Running `npm install` inside `apps/frontend`. Install from the root, so that the workspace stays linked.
