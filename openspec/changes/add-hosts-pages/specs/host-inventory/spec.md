# Spec Delta

## ADDED Requirements

### Requirement: Show the hosts on a page

The dashboard SHALL have a Hosts page that lists every host in the order of the API. For each host it SHALL show the
hostname, environment, status, CPU usage, memory usage, and the names of its projects.

#### Scenario: Open the page

- **WHEN** the user chooses "Hosts" in the main navigation
- **THEN** a table shows one row for each host, in the order of the API
- **AND** "Hosts" is marked as the current page in the navigation

#### Scenario: Summary

- **GIVEN** three healthy hosts, one strained host, and one offline host
- **WHEN** the user views the list
- **THEN** the page shows "1 offline, 1 strained, 3 healthy"

#### Scenario: Unreachable host

- **GIVEN** a host is offline, so its usage is unknown
- **WHEN** the user views the list
- **THEN** its CPU and memory usage read "Unknown", not 0%

#### Scenario: Host without projects

- **GIVEN** no project runs on a host
- **WHEN** the user views the list
- **THEN** its projects read "None"

#### Scenario: No hosts

- **GIVEN** there are no hosts
- **WHEN** the user views the page
- **THEN** a message says that there are no hosts, and there is no table

### Requirement: Show the impact of losing a host on a page

Each hostname in the list SHALL be a link to a page for that host. The page SHALL show the host's environment, status,
and usage, and for each of its projects whether it stays available without the host and which hosts remain.

#### Scenario: Open a host from the list

- **WHEN** the user activates a hostname with the mouse or the keyboard
- **THEN** the page for that host opens, with the hostname as its heading

#### Scenario: Every project stays available

- **GIVEN** every project on a host has a remaining host
- **WHEN** the user opens its page
- **THEN** the page says "Every project stays available without this host."
- **AND** each project shows "Available" and the names of the remaining hosts

#### Scenario: A project becomes unavailable

- **GIVEN** a host runs two projects, and Backend Application has no remaining host
- **WHEN** the user opens its page
- **THEN** the page says "Not available without this host: Backend Application."
- **AND** that project shows "Unavailable" and "None" as its remaining hosts

#### Scenario: Host page without projects

- **GIVEN** no project runs on a host
- **WHEN** the user opens its page
- **THEN** the page says "No project runs on this host.", and there is no table

#### Scenario: Limits of the answer

- **GIVEN** at least one project runs on the host
- **WHEN** the user opens its page
- **THEN** the page says that the spare capacity of the remaining hosts is not checked

#### Scenario: Return to the list

- **WHEN** the user activates "All hosts" on the page of a host
- **THEN** the Hosts page opens

### Requirement: Explain an unknown host address

When the address names a host that does not exist, the dashboard SHALL say "Host not found" and link to the Hosts page.
It SHALL NOT offer to try again, because that cannot help.

#### Scenario: Unknown or invalid host

- **WHEN** the user opens `/hosts/999` or `/hosts/abc`
- **THEN** the heading is "Host not found", and a link leads to the Hosts page
- **AND** there is no "Try again" button

### Requirement: Show progress and failures on the host pages

While their data loads, both pages SHALL show a loading message. When a request fails for a reason other than an unknown
host, they SHALL show an error with a way to try again.

#### Scenario: Loading

- **WHEN** the response has not arrived
- **THEN** the page shows a loading message instead of a table

#### Scenario: Failure and retry

- **GIVEN** the request failed
- **WHEN** the user chooses "Try again" and the request succeeds
- **THEN** the error is replaced by the data
