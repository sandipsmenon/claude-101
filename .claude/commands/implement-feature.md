---
description: Implement a small feature from plan to verified change
argument-hint: '<what the feature should do>'
disable-model-invocation: true
---

Implement this feature: $ARGUMENTS

If the feature is not described above, ask for it and stop.

If it affects both applications, or changes behaviour described in `openspec/specs/`, recommend
`/openspec-propose` instead and stop. Continue only if the user prefers this command.

1. **Understand.** Read the `CLAUDE.md` of each project involved and the closest existing feature. For a
   full-stack example, follow `items` from `apps/backend/app/api/routes/items.py` to
   `apps/frontend/src/components/ItemsPanel.tsx`.
2. **Plan.** List the files to add or change, the API contract if one changes, and the tests. Ask only
   about choices that would change the plan. For a change to more than one project, wait for approval.
3. **Build in dependency order.** Backend, then `make contracts`, then frontend. Use the matching skill:
   - new API resource: `create-python-api`
   - endpoint on an existing resource: `add-api-endpoint`
   - new component: `create-react-component`
   - tests for existing code: `write-tests`
4. **Verify.** Run `make check`. Fix the causes of failures.
5. **Document.** Update docs that the change made wrong.
6. **Report.** Say what the feature does now, which files changed, what you ran, and what is unverified.
