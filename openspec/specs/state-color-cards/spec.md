# state-color-cards Specification

## Purpose
TBD - created by archiving change color-coded-session-cards. Update Purpose after archive.
## Requirements
### Requirement: Card background reflects session state

The session card SHALL display a colored background and border (using inline HSL styles) that corresponds to the session's current state. The color mapping SHALL be:

- `waiting_for_user` and `waiting_for_permission`: Orange tint
- `active`: Blue tint
- `idle`: Green tint (subject to fade behavior)

Both background and border SHALL be colored together for each state.

#### Scenario: Active session card

- **WHEN** a session has `current_state` of `active`
- **THEN** the card SHALL display a blue-tinted background and border via inline HSL styles

#### Scenario: Waiting session card

- **WHEN** a session has `current_state` of `waiting_for_user` or `waiting_for_permission`
- **THEN** the card SHALL display an orange-tinted background and border via inline HSL styles

#### Scenario: Freshly idle session card

- **WHEN** a session has `current_state` of `idle` and `last_updated` is less than 20 minutes ago
- **THEN** the card SHALL display a green-tinted background and border, with intensity based on elapsed time

### Requirement: Idle cards fade over time using quadratic ease-out

When a session is idle, the card's green tint SHALL gradually fade from vibrant green to the default card color over a 20-minute period. The fade SHALL use a quadratic ease-out curve: `intensity = 1 - t²` where `t = clamp(elapsed / 1200000, 0, 1)`. Both background and border SHALL fade together using HSL channel interpolation.

#### Scenario: Just turned idle

- **WHEN** a session transitions to `idle` with `last_updated` equal to current time
- **THEN** the card SHALL display a fully vibrant green tint (intensity = 1.0)

#### Scenario: Idle for 10 minutes

- **WHEN** a session has been `idle` for 10 minutes (t = 0.5)
- **THEN** the card SHALL display a green tint at 75% intensity (1 - 0.25 = 0.75)

#### Scenario: Idle for 20 minutes or more

- **WHEN** a session has been `idle` for 20 minutes or longer
- **THEN** the card SHALL display the default card color (white in light mode, dark blue/gray in dark mode) with no green tint

### Requirement: Card colors support light and dark themes

The state-based card colors SHALL render appropriately in both light and dark themes. The component SHALL use `useTheme()` to determine the active theme and select the appropriate HSL color endpoints.

#### Scenario: Light mode colors

- **WHEN** the application is in light mode
- **THEN** state colors SHALL use light HSL tints with matching borders, and idle fade SHALL interpolate toward white

#### Scenario: Dark mode colors

- **WHEN** the application is in dark mode
- **THEN** state colors SHALL use dark HSL tints with matching borders, and idle fade SHALL interpolate toward the default dark card color

### Requirement: State dot indicator aligns with card colors

The existing state indicator dot SHALL update its colors to be consistent with the new card color scheme.

#### Scenario: Active state dot

- **WHEN** a session is `active`
- **THEN** the state dot SHALL be blue (not green as before)

#### Scenario: Idle state dot

- **WHEN** a session is `idle`
- **THEN** the state dot SHALL be green (not gray as before)

### Requirement: Single shared timer for re-renders

A single `setInterval` (30 seconds) SHALL run in `SessionGrid` to trigger periodic re-renders of all cards. Per-card timers SHALL NOT be used.

#### Scenario: Timer triggers synchronized updates

- **WHEN** 30 seconds elapse
- **THEN** all session cards SHALL re-render simultaneously, updating both idle fade intensity and relative timestamps

### Requirement: Snapshot event preserves server timestamps

The `useClaudeWatch` hook SHALL parse the server-provided `last_updated` ISO string from snapshot events using `new Date(s.last_updated).getTime()` instead of overwriting with `Date.now()`. Real-time events (`state_changed`, `session_added`) SHALL continue using `Date.now()`.

#### Scenario: Reconnection preserves actual timestamps

- **WHEN** the WebSocket reconnects and receives a snapshot
- **THEN** each session's `last_updated` SHALL reflect the server's timestamp, not the reconnection time

