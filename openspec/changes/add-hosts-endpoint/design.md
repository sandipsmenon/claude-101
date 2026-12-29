# Design

## Context

See `proposal.md` for the motivation and `specs/host-inventory/spec.md` for the required behaviour. These facts about
the current code shape the approach:

- Each resource is a slice: schema, service, dependency, router. `items` is the model to follow.
- `DashboardService` already receives `ItemsService` through its constructor, so one service using another has a
  precedent.
- `ItemsService.list_items()` returns every project with its `id` and `name`.
- Handler names become operation IDs in the contract, so they must be unique.
- `tests/test_contract.py` fails while the generated contract is out of date.

## Goals / Non-Goals

**Goals:**

- Make contradictory data impossible, such as an offline host that reports usage or a "healthy" host at 95%.
- Let tests supply their own hosts without patching modules.

**Non-Goals:**

- A repository layer or a configurable limit. Neither has a second use yet.

## Decisions

### Compute the status, and do not store it

The stub data holds only facts: hostname, environment, usage, and project IDs. The service derives the status with
the 80% rule. Stored statuses could contradict the usage next to them.

_Alternative_: return usage only and let clients decide. Every client would then choose its own limit.

### Represent usage as one nullable object

`usage: HostUsage | None` holds both percentages. An unreachable host has `None`, and that alone makes it offline.

_Alternatives_: two nullable numbers, which allow the meaningless state "CPU known, memory unknown"; or zeros, which
make a dead host look idle.

### Separate the stored record from the response

`HostRecord`, a frozen dataclass in `hosts_service.py`, holds the facts. `Host`, a Pydantic schema, is what clients
receive. They differ in two fields: the record has project IDs and no status.

### Take project names from `ItemsService`

`HostsService.__init__(items_service, hosts=_HOSTS)` resolves the IDs, so that a renamed project has one source. A
record with an unknown project ID raises `KeyError` and becomes a 500. This is a mistake in our own data, and hiding
the project would conceal it. A test on the stub data catches it before release.

_Alternative_: copy the names into the host data. The two lists would drift apart.

### Validate filters with enums in the handler's signature

`environment: HostEnvironment | None = None` and `status: HostStatus | None = None`. FastAPI rejects other values and
documents the 422 response. The handler only passes both to the service, which filters after deriving the status.

### Give the summary fixed fields

`HostsSummary` has `healthy`, `strained`, and `offline`. A map from status to count could omit a status that has no
hosts, and its generated TypeScript type would be weaker.

## Risks / Trade-offs

- [Clients may believe that the usage is real] → The handler's description, which appears in the API documentation, says
  that the data is illustrative.
- [The limit of 80% is a guess] → It is one named constant, and the specification states it.
- [A new status later would be a breaking change for strict clients] → Accepted. The three values cover every state that
  usage can express.
