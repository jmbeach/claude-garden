# navigate-button Specification

## Purpose
Defines the navigate-to-terminal button on session tiles that focuses the user's terminal on a session's tmux pane.

## Requirements
### Requirement: Navigate to session terminal via button

Each session tile SHALL display a navigate button that, when clicked, sends a `POST /navigate` request with `{"session_id": "<id>"}` to the claudewatch API using the stored bearer token. On success (HTTP 200), the user's terminal SHALL be activated and the session's tmux pane focused.

#### Scenario: Successful navigation

- **WHEN** user clicks the navigate button on a session tile for session "abc123" that has a tmux pane
- **THEN** the frontend SHALL send `POST /navigate` with `{"session_id": "abc123"}` and the bearer token, and the button SHALL indicate success

#### Scenario: Session not found

- **WHEN** user clicks the navigate button and the API returns HTTP 404
- **THEN** the button SHALL briefly indicate an error state

#### Scenario: Session has no tmux pane

- **WHEN** a session has no `tmux_pane` value (null/undefined)
- **THEN** the navigate button SHALL be hidden or disabled and not send any request

### Requirement: Navigate button receives API connection details

The session tile navigate button SHALL receive the API base URL and bearer token needed to call the navigate endpoint. These SHALL be passed from the parent component that manages the WebSocket connection.

#### Scenario: Token and URL available

- **WHEN** the session grid renders tiles and the user is authenticated
- **THEN** each session tile SHALL have access to the base URL and token for making navigate API calls

#### Scenario: Not authenticated

- **WHEN** no bearer token is available
- **THEN** the navigate button SHALL be disabled or hidden
