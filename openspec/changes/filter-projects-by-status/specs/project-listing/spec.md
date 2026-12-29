# Spec Delta

## Purpose

Lets users and API clients list the projects in the monorepo and narrow that list to the projects with a
given status.

## ADDED Requirements

### Requirement: List all projects by default

The API SHALL return every project, with a total equal to the number of projects, when
`GET /api/v1/items` is called without a `status` parameter.

#### Scenario: No status parameter

- **GIVEN** both active and inactive projects exist
- **WHEN** a client calls `GET /api/v1/items`
- **THEN** the response status is 200
- **AND** the body contains every project in its usual order, and `total` is the number of projects

### Requirement: Filter projects by status through the API

The API SHALL accept an optional `status` query parameter on `GET /api/v1/items` with the value `active`
or `inactive`. It SHALL return only the projects with that status, in their usual order, with a `total`
equal to the number of projects returned.

#### Scenario: Filter by a status

- **GIVEN** both active and inactive projects exist
- **WHEN** a client calls `GET /api/v1/items` with `status` set to `active` or `inactive`
- **THEN** the response status is 200
- **AND** the body contains only the projects with that status, and `total` is their number

#### Scenario: No project has the status

- **GIVEN** no project is inactive
- **WHEN** a client calls `GET /api/v1/items?status=inactive`
- **THEN** the response status is 200
- **AND** `items` is empty and `total` is 0

### Requirement: Reject unsupported status values

The API SHALL reject a `status` value other than `active` or `inactive` with a 422 response that
identifies the `status` parameter. Values are case-sensitive.

#### Scenario: Unsupported value

- **WHEN** a client calls `GET /api/v1/items` with `status` set to `archived`, `all`, `ACTIVE`, or an
  empty value
- **THEN** the response status is 422
- **AND** the error identifies the `status` query parameter

### Requirement: Keep the project count independent of the filter

The dashboard summary SHALL count every project, whatever status filter is applied to the list.

#### Scenario: Summary while the table is filtered

- **GIVEN** the overview page shows a summary count of all projects
- **WHEN** the user filters the projects table by a status
- **THEN** the summary count does not change

### Requirement: Filter the projects table by status

The projects table SHALL offer a control labelled "Status" with the choices All, Active, and Inactive,
wherever the table appears. The table SHALL show only the projects that match the current choice.

#### Scenario: Initial choice

- **WHEN** the user opens a page with the projects table
- **THEN** the choice is All and the table shows every project

#### Scenario: Choose a status

- **WHEN** the user chooses Active or Inactive
- **THEN** the table shows only the projects with that status

#### Scenario: Return to all projects

- **GIVEN** the table is filtered by a status
- **WHEN** the user chooses All
- **THEN** the table shows every project

#### Scenario: Filter is not remembered

- **GIVEN** the user filtered the table by a status
- **WHEN** the user goes to another page and comes back
- **THEN** the choice is All and the table shows every project

#### Scenario: Keyboard use

- **WHEN** the user moves focus to the control with the keyboard and changes the choice
- **THEN** the table shows the projects that match the new choice
- **AND** focus stays on the control

### Requirement: Explain an empty filter result

When no project matches the chosen status, the interface SHALL say that there are no projects with that
status, and SHALL NOT suggest that no projects exist at all.

#### Scenario: No project matches

- **GIVEN** projects exist, but none is inactive
- **WHEN** the user chooses Inactive
- **THEN** the message "No inactive projects." replaces the table
- **AND** the control stays available

#### Scenario: No projects exist

- **GIVEN** no projects exist
- **WHEN** the user views the list with the choice All
- **THEN** the existing message about adding a first project is shown

### Requirement: Show progress and failures while filtering

While a filtered list loads or after it fails to load, the interface SHALL show the loading or error state
in place of the table, and SHALL keep the control available with the user's choice.

#### Scenario: Filtered list is loading

- **WHEN** the user chooses a status and the response has not arrived
- **THEN** a loading message replaces the table
- **AND** the control still shows the user's choice and can be changed

#### Scenario: Choice changes before the response arrives

- **GIVEN** the user chose a status and its response has not arrived
- **WHEN** the user makes a different choice
- **THEN** the table shows the result for the latest choice, even if the earlier response arrives later

#### Scenario: Filtered list fails to load

- **WHEN** the user chooses a status and the request fails
- **THEN** an error message with a way to try again replaces the table
- **AND** trying again requests the list for the current choice
