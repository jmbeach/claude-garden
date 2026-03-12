## Why

Claude Code users running multiple sessions need visibility into what each instance is doing. Currently there's no unified dashboard — you have to switch between terminal panes. Claude Garden provides a real-time web UI that connects to a running claudewatch daemon and displays all active sessions at a glance.

## What Changes

- New website project (Claude Garden) that serves a single-page dashboard
- Connects to the claudewatch WebSocket API at `ws://127.0.0.1:3456/ws?token=<API_KEY>` for real-time session updates
- Displays sessions in a responsive grid of tiles showing session ID, working directory, permission mode, and current state
- Tiles update live as sessions are added, removed, or change state via WebSocket events (`snapshot`, `session_added`, `session_removed`, `state_changed`)

## Capabilities

### New Capabilities
- `session-grid`: Responsive grid layout displaying session tiles with live state indicators
- `ws-connection`: WebSocket client that connects to claudewatch, handles authentication, and processes real-time events

### Modified Capabilities
<!-- No existing capabilities to modify — this is a greenfield project -->

## Impact

- New frontend project added to this repository
- Depends on a running claudewatch daemon (external dependency, not modified)
- No backend changes — purely a client-side application consuming the claudewatch WebSocket API
