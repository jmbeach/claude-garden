## Why

Session cards in the dashboard are currently displayed in arbitrary order (insertion order from the WebSocket). This makes it hard to spot sessions that need attention — particularly those waiting for user input or permission. Sorting by state priority ensures actionable items surface first.

## What Changes

- Add sorting logic to session cards before rendering in `SessionGrid`
- Sort order: waiting states first (`waiting_for_user`, `waiting_for_permission`), then `active`, then `idle`
- Tie-break within each state group by most recently updated (newest first)
- Requires tracking a `last_updated` timestamp on each session

## Capabilities

### New Capabilities
- `session-sorting`: Sort session cards by state priority (waiting > active > idle) with recency tie-breaking

### Modified Capabilities
- `session-grid`: Display order of session cards changes from insertion order to priority-sorted order

## Impact

- `src/components/SessionGrid.tsx` — apply sort before rendering
- `src/hooks/useClaudeWatch.ts` — track `last_updated` timestamp on state changes
- `src/types.ts` — add `last_updated` field to `Session` interface
