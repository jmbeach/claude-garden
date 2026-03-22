# last-update-timestamp Specification

## Purpose
TBD - created by archiving change color-coded-session-cards. Update Purpose after archive.
## Requirements
### Requirement: Display last-update timestamp on session cards

Each session card SHALL display the time of the last update in a human-readable format.

#### Scenario: Recently updated session

- **WHEN** a session's `last_updated` is less than 60 seconds ago
- **THEN** the card SHALL display "just now"

#### Scenario: Minutes ago

- **WHEN** a session's `last_updated` is between 1 and 59 minutes ago
- **THEN** the card SHALL display the elapsed time as "<N>m ago" (e.g., "5m ago")

#### Scenario: Hours ago

- **WHEN** a session's `last_updated` is between 1 and 23 hours ago
- **THEN** the card SHALL display the elapsed time as "<N>h ago" (e.g., "2h ago")

#### Scenario: More than 24 hours ago

- **WHEN** a session's `last_updated` is 24 hours or more ago
- **THEN** the card SHALL display the absolute date and time

### Requirement: Timestamp updates periodically

The displayed timestamp SHALL update periodically so it remains accurate without requiring a page refresh.

#### Scenario: Timestamp auto-refresh

- **WHEN** time passes while the dashboard is open
- **THEN** the displayed relative timestamps SHALL update at least every 30 seconds

