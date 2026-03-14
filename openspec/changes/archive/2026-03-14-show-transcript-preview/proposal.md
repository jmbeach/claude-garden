## Why

Session tiles currently show only metadata (ID, cwd, state, permission mode) with no indication of what Claude or the user is actually doing. Users must switch to the terminal to see conversation context. Showing a preview of the most recent user or assistant message gives at-a-glance awareness of each session's activity.

## What Changes

- Add a `last_lines` property to the `Session` type — an array of the last 5 raw JSON lines from the transcript, as returned by the API
- Parse `last_lines` to find the most recent entry with `"type": "user"` or `"type": "assistant"`
- Display a truncated text preview of that message on each `SessionTile`
- Handle the `state_changed` event (or a new event) carrying updated `last_lines`

## Capabilities

### New Capabilities

- `transcript-preview`: Parsing `last_lines` transcript data and rendering a message preview on session tiles

### Modified Capabilities

- `session-grid`: Session tiles gain a new transcript preview row below existing metadata

## Impact

- **Types**: `Session` interface gains `last_lines` field
- **Components**: `SessionTile` renders preview text
- **Hook**: `useClaudeWatch` must propagate `last_lines` from API events
- **No new dependencies**
