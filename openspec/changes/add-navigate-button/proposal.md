## Why

The claudewatch daemon already exposes a `POST /navigate` endpoint that activates a terminal and focuses the tmux pane for a given session. However, the claude-garden frontend has no way to invoke it — users must switch to their terminal manually. Adding a "Go to terminal" button on each session tile lets users jump directly to a session's pane with a single click.

## What Changes

- Add a navigate button to `SessionTile` that sends `POST /navigate` with the session's ID to the claudewatch API
- Create a small API helper in the frontend to call the navigate endpoint with the stored auth token
- Handle error states (session not found, no tmux pane) with user-visible feedback

## Capabilities

### New Capabilities

- `navigate-button`: Click-to-navigate UI on session tiles that calls the claudewatch `POST /navigate` endpoint

### Modified Capabilities

_None — the backend endpoint already exists. This change is frontend-only._

## Impact

- **Frontend components**: `SessionTile.tsx` gains a navigate button; new API call utility
- **Backend**: No changes — uses existing `POST /navigate` endpoint
- **Dependencies**: None added
