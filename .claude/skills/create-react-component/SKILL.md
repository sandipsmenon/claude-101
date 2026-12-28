---
name: create-react-component
description: Create a reusable React component with tests in apps/frontend. Use when the user asks for a new UI component, panel, or widget in the dashboard. Not for new pages or API calls alone.
argument-hint: '<ComponentName> <what it should show or do>'
---

# Create a React component

## Purpose

Add a typed, accessible, tested component that fits the frontend's layers and looks like the rest of
the dashboard.

## When to use

- The dashboard needs an interface element that no existing component covers.
- Repeated JSX should become one component.

Do not use it when a prop on an existing component would do, or for a function that returns no JSX.

## Prerequisites

- What the component shows, and what the user can do with it.
- Where its data comes from: props, or an endpoint that already exists. If the endpoint is missing, run
  the `create-python-api` or `add-api-endpoint` skill first.

Request: $ARGUMENTS

## Steps

1. **Look for an existing component.** List `apps/frontend/src/components/` and read the closest match.
   If it covers the need, say so and extend it instead.
2. **Choose the kind.**
   - _Presentational_: receives everything through props. This is the default. Model: `DataTable.tsx`.
   - _Panel_: connects one query hook to the UI. Models: `HealthPanel.tsx`, `ItemsPanel.tsx`.
3. **Create the component** at `src/components/<Name>.tsx` from
   [templates/Component.tsx.template](templates/Component.tsx.template) or
   [templates/Panel.tsx.template](templates/Panel.tsx.template).
4. **For a panel, add the data path if it is missing**: service function, then query key, then hook.
5. **Handle every state**: long text, no data, and for panels loading and error through `QueryState`.
6. **Create the test** at `src/tests/components/<Name>.test.tsx` from
   [templates/Component.test.tsx.template](templates/Component.test.tsx.template).
7. **Use the component** where the request needs it. An unused component is not finished.

## Repository conventions

`apps/frontend/CLAUDE.md` and `.claude/rules/frontend.md` apply. The mistakes to watch for here:

- default palette classes instead of theme tokens
- a hand-written type for an API response
- a hook that fetches inside a presentational component

## Validation

```bash
make test-frontend
npm run lint:frontend
```

Then run `make format`. If a browser is available, look at the component at 390 px and 1280 px wide.
Otherwise say that the appearance is unverified.

## Expected output

- `src/components/<Name>.tsx` with one named export
- `src/tests/components/<Name>.test.tsx` covering each state and interaction
- the place where the component is used
- a summary of the props and any state that could not be tested

## Example

```text
/create-react-component CopyButton copies the response body in the API explorer and confirms it
```

Creates `CopyButton.tsx`, built on `Button`, with a `text` prop. Tests cover the copied and failed
states. `ApiResponseViewer.tsx` renders it next to "Send again".
