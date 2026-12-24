# session-grid Specification

## Purpose
TBD - created by archiving change claude-garden. Update Purpose after archive.
## Requirements
### Requirement: Session grid layout
The application SHALL display Claude Code sessions in a responsive grid of tiles, sorted by state priority and recency. Each tile SHALL show the session's key information at a glance.

#### Scenario: Sessions displayed in sorted grid
- **WHEN** the application receives a `snapshot` event with sessions
- **THEN** each session SHALL be rendered as a tile in a responsive grid layout, sorted by state priority (waiting > active > idle) with recency tie-breaking

#### Scenario: Empty state
- **WHEN** the application has no sessions (empty `claudes` array)
- **THEN** a message SHALL be displayed indicating no active sessions

### Requirement: Session tile content

Each session tile SHALL display the following information:

- Session ID (truncated for readability)
- Working directory (`cwd`)
- Permission mode
- Current state with a color-coded indicator
- Transcript preview showing the most recent user or assistant message (when available)

#### Scenario: Tile displays session details

- **WHEN** a session tile is rendered
- **THEN** the tile SHALL show the session ID, working directory, permission mode, current state, and transcript preview (if available)

### Requirement: State color indicators
The session tile SHALL display a color-coded indicator based on the session's current state:
- `active` → green
- `idle` → gray
- `waiting_for_user` → amber
- `waiting_for_permission` → orange

#### Scenario: Active session indicator
- **WHEN** a session has `current_state` of `active`
- **THEN** the tile SHALL display a green state indicator

#### Scenario: Waiting for user indicator
- **WHEN** a session has `current_state` of `waiting_for_user`
- **THEN** the tile SHALL display an amber state indicator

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

