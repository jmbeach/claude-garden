# session-sorting Specification

## Purpose
Defines how session cards are sorted in the dashboard grid by state priority and recency.

## Requirements
### Requirement: Session state priority sorting
The system SHALL sort session cards by state priority: waiting states (`waiting_for_user`, `waiting_for_permission`) first, `active` second, `idle` last.

#### Scenario: Waiting sessions appear before active sessions
- **WHEN** the dashboard has sessions in `waiting_for_user` and `active` states
- **THEN** all waiting sessions SHALL appear before all active sessions

#### Scenario: Waiting sessions appear before idle sessions
- **WHEN** the dashboard has sessions in `waiting_for_permission` and `idle` states
- **THEN** all waiting sessions SHALL appear before all idle sessions

#### Scenario: Active sessions appear before idle sessions
- **WHEN** the dashboard has sessions in `active` and `idle` states
- **THEN** all active sessions SHALL appear before all idle sessions

#### Scenario: Both waiting states share the same priority
- **WHEN** the dashboard has sessions in both `waiting_for_user` and `waiting_for_permission` states
- **THEN** they SHALL be interleaved by recency, not grouped by specific waiting sub-state

### Requirement: Recency tie-breaking within state groups
Within sessions of the same state priority, the system SHALL sort by most recently updated first.

#### Scenario: Two active sessions sorted by recency
- **WHEN** two sessions are both in `active` state and session A was updated more recently than session B
- **THEN** session A SHALL appear before session B

#### Scenario: Newly changed session moves to top of its group
- **WHEN** a session receives a `state_changed` event but remains in the same state group
- **THEN** it SHALL move to the top of its state group

### Requirement: Last updated timestamp tracking
Each session SHALL have a `last_updated` timestamp set when the session is first seen or when its state changes.

#### Scenario: Timestamp set on snapshot
- **WHEN** a `snapshot` event provides initial sessions
- **THEN** each session SHALL receive a `last_updated` timestamp of the current time

#### Scenario: Timestamp updated on state change
- **WHEN** a `state_changed` event is received for a session
- **THEN** that session's `last_updated` timestamp SHALL be updated to the current time

#### Scenario: Timestamp set on session added
- **WHEN** a `session_added` event is received
- **THEN** the new session SHALL receive a `last_updated` timestamp of the current time
