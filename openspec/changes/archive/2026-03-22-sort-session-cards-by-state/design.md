## Context

Session cards in the dashboard render in WebSocket insertion order. Users managing multiple Claude Code sessions need to quickly identify which sessions require attention. Currently, a session waiting for permission can appear buried below idle sessions.

The `Session` interface has `current_state` (active/idle/waiting_for_user/waiting_for_permission) but no timestamp tracking when state last changed. The `useClaudeWatch` hook manages session state via WebSocket events.

## Goals / Non-Goals

**Goals:**
- Sort session cards so waiting states surface first, then active, then idle
- Tie-break within the same state group by most recently updated
- Maintain sort order reactively as state changes arrive

**Non-Goals:**
- Persisting sort preferences or allowing user-configurable sort options
- Server-side sorting — this is purely a client-side concern
- Adding any new UI controls or indicators for sort order

## Decisions

### 1. Add `last_updated` timestamp to Session type

Add a `last_updated: number` field (epoch ms via `Date.now()`) to the `Session` interface. This is set client-side in `useClaudeWatch` whenever a session is created or its state changes.

**Rationale**: The backend doesn't provide a timestamp. Client-side timestamps are sufficient since sorting is purely a display concern. Using `number` (epoch ms) avoids Date object overhead and simplifies comparison.

**Alternative considered**: Using array index as a proxy for recency — rejected because insertion order doesn't reflect update order after state changes.

### 2. Sort in SessionGrid, not in the hook

Apply sorting in `SessionGrid` using `useMemo` to derive a sorted copy of the sessions array.

**Rationale**: Keeps the hook as a data source and the component responsible for presentation. Sorting in the hook would mix data management with display logic. `useMemo` avoids re-sorting on every render when sessions haven't changed.

**Alternative considered**: Sorting in `useClaudeWatch` — rejected to maintain separation of concerns.

### 3. State priority map

Use a simple numeric priority map:
- `waiting_for_user`: 0
- `waiting_for_permission`: 0
- `active`: 1
- `idle`: 2

Both waiting states share priority 0 (highest) since both require user attention.

**Rationale**: A flat map is straightforward and easy to modify. Grouping both waiting states reflects the user's mental model — "needs my attention" vs "working" vs "done for now."

## Risks / Trade-offs

- **Client-side timestamps are approximate**: If two sessions change state in the same millisecond, order between them is arbitrary. This is acceptable for a dashboard with typically <20 sessions.
- **Snapshot events lack timestamps**: On initial load, all sessions get the same `last_updated`. They'll sort by state priority only until the first state change. This is acceptable since the initial order within a state group is arbitrary anyway.
