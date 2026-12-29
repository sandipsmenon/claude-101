# Design

## Context

See `proposal.md` for motivation and `specs/project-listing/spec.md` for the required behaviour. These
facts about the current code shape the approach:

- `ItemsService.list_items()` returns the module-level tuple `_ITEMS`. Both stub items are active.
- `DashboardService` calls `list_items()` for `total_projects`, so its default must stay "everything".
- `ItemStatus` already exists as a `StrEnum` and is exported from `packages/api-contracts`. The frontend's
  `types/api.ts` does not re-export it yet.
- `apiGet` accepts only the literal paths of the contract and has no support for query parameters.
- `ItemsPanel` calls `useItems` and is rendered by both `ProjectsPage` and `OverviewPage`. `Panel` already
  has an `actions` slot opposite the title.
- In `testUtils.tsx`, `mockApi` matches on the path alone, and its responders cannot see the request.

## Goals / Non-Goals

**Goals:**

- Reuse the existing layers, enum, and components.
- Let the compiler reject a status that the contract does not know.

**Non-Goals:**

- A general filtering mechanism, in the API or the UI.
- A reusable select component. This is its first use.

## Decisions

### Declare the parameter as `status: ItemStatus | None = None`

The handler passes it to `list_items(status)`, and the service filters. FastAPI validates the value and
documents the 422 response, so no custom error handling is needed. The service parameter also defaults to
`None`, which leaves `DashboardService` unchanged.

_Alternative_: accept `all` as a value. It would give clients two ways to ask for the same thing and need an
enum that differs from the item's own status.

### Give `ItemsService` its items through `__init__`

The stub data has no inactive item, so it cannot prove that filtering works, and changing it would break the
promise that existing calls behave as today. `ItemsService.__init__` takes `items: tuple[Item, ...]` and
defaults to `_ITEMS`. Tests pass mixed data directly, or through `app.dependency_overrides` for HTTP.
Production wiring in `dependencies.py` does not change.

_Alternatives_: add an inactive stub item (changes today's response), or patch the module (against the
backend's test conventions).

### Add an optional `query` argument to `apiGet`

`apiGet(path, signal, query?)` takes a `Record<string, string>` and appends it with `URLSearchParams`. The
path stays a checked literal, and existing callers do not change. `getItems(status?, signal?)` types its
status as `ItemStatus`, so the type is checked where the value enters. Without a status, no query string is
sent.

_Alternative_: derive the query type from the generated `paths`. It is stricter, but needs complex generic
types for one parameter.

### Make the status part of the query key

`queryKeys.items` becomes a function of the optional status, like `rawResponse`. Each choice is then a
separate TanStack Query entry, so a late response cannot replace the result of a newer choice. Returning to
a recent choice uses the cache (`staleTime` is 10 seconds). The first load of a choice shows the normal
`QueryState` loading state.

_Alternative_: keep the previous rows visible while loading. That shows rows that contradict the control and
needs an extra "updating" state.

### Use a native `<select>` in the panel's `actions` slot

`ItemsPanel` holds the choice in `useState` and renders a visibly labelled "Status" select. It works by
keyboard, is compact at 390 px, and sits outside `QueryState`, so it stays available during loading, errors,
and empty results. Local state also gives the required reset to All when the page is opened again.

The component maps All to "no status" and parses the select's string value into a known choice without a type
cast. The empty message depends on the choice.

_Alternative_: a radio group as on the API explorer page. It takes more room in the panel header and would
duplicate that page's styling or require extracting a component.

## Risks / Trade-offs

- [Choosing Inactive always gives an empty table with the current stub data] → The specific empty message
  explains it. Tests use mixed data to prove the filter.
- [A client that already sends `status` could now get a filtered list or a 422] → Accepted. The parameter was
  never documented, and the repository's only client does not send it.
- [The table briefly gives way to a loading message on the first use of each choice] → Accepted for
  consistency with the other panels.
- [Extending `mockApi` could disturb existing tests] → Pass the request URL to responders as an argument.
  Existing responders ignore it and need no change.
