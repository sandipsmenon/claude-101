# host-inventory Specification

## Purpose

Lets API clients and users of the dashboard see the hosts that run the monorepo's projects, find the ones that need
attention, and learn which projects are affected.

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

### Requirement: Describe the impact of losing a host

The API SHALL return the impact of losing one host when `GET /api/v1/hosts/{host_id}/impact` is called with its `id`.
The response SHALL contain the `host`, equal to its entry in `GET /api/v1/hosts`, and one entry in `projects` for each
project on it.

#### Scenario: Known host

- **WHEN** a client requests the impact of a host that exists
- **THEN** the response status is 200
- **AND** `host` equals the entry with the same `id` in `GET /api/v1/hosts`
- **AND** `projects` has one entry, with `id` and `name`, for each project on the host

### Requirement: Name the remaining hosts of each project

Each project in the impact SHALL have `remaining_hosts`, the hostnames in alphabetical order of the other hosts that
run the project in the same environment and are not `offline`.

#### Scenario: Another host runs the project

- **GIVEN** two healthy production hosts run the same project
- **WHEN** a client requests the impact of one of them
- **THEN** the `remaining_hosts` of the project contains only the other one

#### Scenario: Strained replacement

- **GIVEN** the only other host of a project in the same environment is strained
- **WHEN** a client requests the impact
- **THEN** the strained host is in `remaining_hosts`

#### Scenario: Offline replacement

- **GIVEN** the only other host of a project in the same environment is offline
- **WHEN** a client requests the impact
- **THEN** `remaining_hosts` is empty

#### Scenario: Host in another environment

- **GIVEN** a project runs on one production host and one staging host
- **WHEN** a client requests the impact of the production host
- **THEN** `remaining_hosts` is empty

#### Scenario: Several remaining hosts

- **GIVEN** a project also runs on the hosts `web-3` and `web-2` in the same environment
- **WHEN** a client requests the impact
- **THEN** `remaining_hosts` is `web-2`, `web-3`

### Requirement: Say whether projects stay available

Each project in the impact SHALL have `stays_available`, which is true when it has at least one remaining host. The
response SHALL have `all_stay_available`, which is true when no project on the host becomes unavailable.

#### Scenario: Every project is covered

- **GIVEN** every project on a host has a remaining host
- **WHEN** a client requests the impact
- **THEN** `stays_available` is true for each project, and `all_stay_available` is true

#### Scenario: One project is not covered

- **GIVEN** a host runs two projects, and only one of them has a remaining host
- **WHEN** a client requests the impact
- **THEN** `stays_available` is true for that project and false for the other
- **AND** `all_stay_available` is false

#### Scenario: Host without projects

- **GIVEN** no project runs on a host
- **WHEN** a client requests its impact
- **THEN** `projects` is empty, and `all_stay_available` is true

#### Scenario: Host is already offline

- **GIVEN** an offline host runs a project that has no remaining host
- **WHEN** a client requests its impact
- **THEN** the response status is 200, and `stays_available` is false for the project

### Requirement: Reject unknown hosts

The API SHALL answer a request for the impact of a host that does not exist with a 404 response, and a `host_id` that
is not a whole number with a 422 response.

#### Scenario: Unknown host

- **GIVEN** no host has the `id` 999
- **WHEN** a client calls `GET /api/v1/hosts/999/impact`
- **THEN** the response status is 404, and `detail` is "Host not found"

#### Scenario: Invalid identifier

- **WHEN** a client calls `GET /api/v1/hosts/web-prod-1/impact`
- **THEN** the response status is 422
- **AND** the error identifies `host_id`
