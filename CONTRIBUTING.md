# Contributing

How to propose a change, whether you write it yourself or with an AI assistant.

## Set up

Follow the quick start in the [README](README.md#quick-start), then run `make check`. It should pass before
you change anything.

## Make a change

1. Create a branch with a short, descriptive name, such as `add-item-detail`.
2. Read the `CLAUDE.md` of the project you are changing. The conventions apply to people too.
3. For a larger feature, [plan it with OpenSpec](docs/guides/spec-driven-development.md) and have the
   plan reviewed first.
4. Make the change with its tests. Keep it to one purpose.
5. If you changed the API, run `make contracts` and commit the generated files.
6. Run `make format`, then `make check`.
7. Commit with an imperative subject of at most 72 characters: `Add item detail endpoint`.

## Open a pull request

Describe the problem, the approach, and how you verified it. Include a screenshot for a visual change. CI
runs the workflow of each application you touched, plus the repository checks.

## Work with an AI assistant

You are responsible for everything you submit, whoever typed it.

- Read the whole diff before you commit. Be able to explain each line.
- Run `/review` for a second opinion. It does not replace a human reviewer.
- Never paste secrets or customer data into a prompt.
- If the assistant repeats a mistake, improve the instructions in the same pull request.

## Change the instructions

`CLAUDE.md` files and `.claude/` affect everyone's sessions, so review them like code.

- Put the instruction in the narrowest place that covers it. See
  [Instruction strategies](docs/claude-code/instruction-strategies.md#choose-a-location).
- Write something that can be checked: "Name hooks `useThing.ts`", not "Use good names".
- Remove or merge an old instruction when you add a new one.
- Try it in a new session, and run `make validate`.
- Say in the pull request which mistake the instruction prevents.

Keep personal preferences in `CLAUDE.local.md` or `.claude/settings.local.json`. Git ignores both.

## Record a decision

Write an ADR when a choice was hard to make or would be expensive to undo. See the
[list of decisions](docs/adr/README.md) and use the `documentation` skill.
