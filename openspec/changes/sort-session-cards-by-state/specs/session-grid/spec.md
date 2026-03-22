## MODIFIED Requirements

### Requirement: Session grid layout
The application SHALL display Claude Code sessions in a responsive grid of tiles, sorted by state priority and recency. Each tile SHALL show the session's key information at a glance.

#### Scenario: Sessions displayed in sorted grid
- **WHEN** the application receives a `snapshot` event with sessions
- **THEN** each session SHALL be rendered as a tile in a responsive grid layout, sorted by state priority (waiting > active > idle) with recency tie-breaking

#### Scenario: Empty state
- **WHEN** the application has no sessions (empty `claudes` array)
- **THEN** a message SHALL be displayed indicating no active sessions

### Requirement: Live tile updates
Session tiles SHALL update in real time without page refresh when session state changes, and the sort order SHALL be recalculated.

#### Scenario: Session added
- **WHEN** a `session_added` event is received
- **THEN** a new tile SHALL appear in the grid at the correct sorted position without page refresh

#### Scenario: Session removed
- **WHEN** a `session_removed` event is received
- **THEN** the corresponding tile SHALL be removed from the grid

#### Scenario: State changed reorders tiles
- **WHEN** a `state_changed` event is received that changes a session's state group
- **THEN** the tile SHALL move to its new sorted position in the grid
