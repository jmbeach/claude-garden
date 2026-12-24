## Context

The claudewatch daemon already implements `POST /navigate` which activates the terminal app and focuses the tmux pane for a given session. The claude-garden React frontend displays session tiles but has no mechanism to invoke navigation. Users must manually find and switch to the correct terminal pane.

The frontend authenticates to claudewatch via a bearer token stored in React state (entered via `TokenInput`). The base URL is derived from the current WebSocket connection host/port.

## Goals / Non-Goals

**Goals:**

- Let users click a button on a session tile to jump to that session's terminal pane
- Provide visual feedback on navigation success/failure
- Reuse the existing `POST /navigate` endpoint — no backend changes

**Non-Goals:**

- Modifying the backend navigate endpoint or adding new endpoints
- Adding navigation for sessions without tmux panes (show disabled state instead)
- Keyboard shortcuts or bulk navigation

## Decisions

### 1. Button placement: inside SessionTile header row

Place a small icon button (terminal/external-link icon) in the tile header next to the session ID. This keeps the action discoverable without dominating the tile layout.

**Alternative considered:** Floating action button or context menu — rejected as over-engineered for a single action.

### 2. API call via fetch helper

Create a thin `navigateToSession(baseUrl, token, sessionId)` helper that calls `POST /navigate` with the bearer token. This keeps API logic out of the component and is reusable.

**Alternative considered:** Inline fetch in the click handler — rejected for testability and reuse.

### 3. Error feedback via transient button state

On error (404, 422), briefly change the button appearance (red flash / tooltip). No toast library needed — keep dependencies minimal.

**Alternative considered:** Toast/snackbar library — rejected as adding a dependency for a single use case.

## Risks / Trade-offs

- **[Cross-origin]** If the frontend is served from a different origin than claudewatch, CORS must allow the request. → Mitigation: claudewatch already handles CORS for the WebSocket; verify it applies to POST routes too.
- **[No tmux pane]** Some sessions may lack a tmux pane (422 response). → Mitigation: Disable or hide the button when `session.tmux_pane` is absent.
- **[macOS only]** Terminal activation uses macOS-specific APIs. → Mitigation: This is an existing backend constraint; frontend just calls the endpoint.
