# ws-connection Specification

## Purpose
TBD - created by archiving change claude-garden. Update Purpose after archive.
## Requirements
### Requirement: WebSocket connection
The application SHALL connect to the claudewatch WebSocket endpoint at the configured host and port with the provided API token.

#### Scenario: Successful connection
- **WHEN** the user provides a valid API token and the claudewatch daemon is running
- **THEN** the application SHALL establish a WebSocket connection to `ws://<host>:<port>/ws?token=<API_KEY>`

#### Scenario: Connection refused
- **WHEN** the claudewatch daemon is not running or unreachable
- **THEN** the application SHALL display a connection error message

### Requirement: Token input
The application SHALL provide a form for the user to enter the claudewatch API token before connecting.

#### Scenario: First visit
- **WHEN** the user opens the application with no stored token
- **THEN** a token input form SHALL be displayed

#### Scenario: Token persistence
- **WHEN** the user enters a valid token and connects successfully
- **THEN** the token SHALL be stored in localStorage for subsequent visits

#### Scenario: Stored token
- **WHEN** the user opens the application with a previously stored token
- **THEN** the application SHALL automatically attempt to connect using the stored token

### Requirement: Event processing
The application SHALL process all claudewatch WebSocket events and maintain an accurate session state map.

#### Scenario: Snapshot event
- **WHEN** a `snapshot` event is received
- **THEN** the application SHALL replace the entire session state with the snapshot data

#### Scenario: Session added event
- **WHEN** a `session_added` event is received
- **THEN** the application SHALL add the new session to the state map

#### Scenario: Session removed event
- **WHEN** a `session_removed` event is received
- **THEN** the application SHALL remove the session from the state map by `session_id`

#### Scenario: State changed event
- **WHEN** a `state_changed` event is received
- **THEN** the application SHALL update the `current_state` of the matching session

### Requirement: Auto-reconnect
The application SHALL automatically reconnect when the WebSocket connection is lost.

#### Scenario: Connection lost
- **WHEN** the WebSocket connection is unexpectedly closed
- **THEN** the application SHALL attempt to reconnect with exponential backoff

#### Scenario: Reconnection status
- **WHEN** the application is attempting to reconnect
- **THEN** a connection status banner SHALL be displayed to the user

### Requirement: Connection status indicator
The application SHALL display the current WebSocket connection status.

#### Scenario: Connected
- **WHEN** the WebSocket connection is established
- **THEN** a "Connected" indicator SHALL be displayed

#### Scenario: Disconnected
- **WHEN** the WebSocket connection is lost
- **THEN** a "Disconnected" indicator SHALL be displayed with reconnection status

