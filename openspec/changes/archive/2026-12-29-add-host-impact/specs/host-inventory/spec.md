# Spec Delta

## ADDED Requirements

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
