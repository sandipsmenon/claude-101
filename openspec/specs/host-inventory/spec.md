# host-inventory Specification

## Purpose

Lets API clients see the hosts that run the monorepo's projects, find the ones that need attention, and learn
which projects are affected.

## Requirements

### Requirement: List hosts

The API SHALL return every host when `GET /api/v1/hosts` is called without parameters. Each host SHALL have an
`id`, a `hostname`, an `environment`, a `status`, its `usage`, and its `projects`. The `environment` SHALL be
`production`, `staging`, or `development`.

#### Scenario: No parameters

- **GIVEN** hosts exist in several environments
- **WHEN** a client calls `GET /api/v1/hosts`
- **THEN** the response status is 200
- **AND** `hosts` contains every host with exactly the fields listed above
- **AND** `total` is the number of hosts

#### Scenario: No hosts exist

- **GIVEN** there are no hosts
- **WHEN** a client calls `GET /api/v1/hosts`
- **THEN** the response status is 200
- **AND** `hosts` is empty, `total` is 0, and every summary count is 0

#### Scenario: Repeated calls

- **WHEN** a client calls `GET /api/v1/hosts` twice
- **THEN** both responses are identical

### Requirement: Report current usage

The `usage` of a reachable host SHALL contain `cpu_percent` and `memory_percent`, each a whole number from 0 to
100. The `usage` of an unreachable host SHALL be null, never zero, because its usage is unknown.

#### Scenario: Reachable host

- **GIVEN** a host uses 42% of its CPU and 58% of its memory
- **WHEN** a client lists the hosts
- **THEN** its `usage` has `cpu_percent` 42 and `memory_percent` 58

#### Scenario: Unreachable host

- **GIVEN** a host cannot be reached
- **WHEN** a client lists the hosts
- **THEN** its `usage` is null

### Requirement: Derive the status from usage

A host's `status` SHALL be `offline` when the host is unreachable, `strained` when its CPU or memory usage is 80
percent or more, and `healthy` otherwise.

#### Scenario: Both values below the limit

- **GIVEN** a host uses 79% of its CPU and 79% of its memory
- **WHEN** a client lists the hosts
- **THEN** its `status` is `healthy`

#### Scenario: One value at the limit

- **GIVEN** a host uses 80% of either its CPU or its memory, and less of the other
- **WHEN** a client lists the hosts
- **THEN** its `status` is `strained`

#### Scenario: Unreachable

- **GIVEN** a host cannot be reached
- **WHEN** a client lists the hosts
- **THEN** its `status` is `offline`

### Requirement: Put hosts that need attention first

The API SHALL order hosts by status, with `offline` first, then `strained`, then `healthy`. Hosts with the same
status SHALL be in alphabetical order of hostname.

#### Scenario: Mixed statuses

- **GIVEN** a healthy host, a strained host, and an offline host
- **WHEN** a client lists the hosts
- **THEN** they appear in the order offline, strained, healthy

#### Scenario: Same status

- **GIVEN** two healthy hosts, `web-1` and `api-1`
- **WHEN** a client lists the hosts
- **THEN** `api-1` appears before `web-1`

### Requirement: Name the projects on each host

Each host's `projects` SHALL contain the `id` and `name` of every project that runs on it, equal to those that
`GET /api/v1/items` returns.

#### Scenario: Host with projects

- **WHEN** a client compares the projects on the hosts with the response of `GET /api/v1/items`
- **THEN** every project on a host has the same `id` and `name` there

#### Scenario: Host without projects

- **GIVEN** no project runs on a host
- **WHEN** a client lists the hosts
- **THEN** the host is still listed, and its `projects` is empty

### Requirement: Summarize hosts by status

The response SHALL contain a `summary` with the number of returned hosts that are `healthy`, `strained`, and
`offline`. All three counts SHALL always be present, and their sum SHALL equal `total`.

#### Scenario: Unfiltered summary

- **GIVEN** hosts with different statuses
- **WHEN** a client lists the hosts
- **THEN** each count equals the number of returned hosts with that status, and the counts add up to `total`

#### Scenario: Filtered summary

- **GIVEN** hosts in several environments
- **WHEN** a client filters the hosts by one environment
- **THEN** `total` and the summary count only the hosts in that environment

### Requirement: Filter hosts

The API SHALL accept the optional query parameters `environment` and `status` on `GET /api/v1/hosts`. It SHALL
return only the hosts that match every parameter given, in the usual order.

#### Scenario: Filter by environment

- **WHEN** a client calls `GET /api/v1/hosts?environment=production`
- **THEN** the response contains all production hosts and no others

#### Scenario: Filter by status

- **WHEN** a client calls `GET /api/v1/hosts?status=offline`
- **THEN** the response contains all offline hosts and no others

#### Scenario: Combine filters

- **WHEN** a client calls `GET /api/v1/hosts?environment=production&status=strained`
- **THEN** the response contains only hosts that are both in production and strained

#### Scenario: Nothing matches

- **GIVEN** no production host is offline
- **WHEN** a client calls `GET /api/v1/hosts?environment=production&status=offline`
- **THEN** the response status is 200
- **AND** `hosts` is empty, `total` is 0, and every summary count is 0

### Requirement: Reject unsupported filter values

The API SHALL reject an unsupported value of `environment` or `status` with a 422 response that identifies the
parameter. Values are case-sensitive.

#### Scenario: Unsupported value

- **WHEN** a client sends `environment` or `status` with an unknown value, a value in capitals, or an empty value
- **THEN** the response status is 422
- **AND** the error identifies the query parameter
