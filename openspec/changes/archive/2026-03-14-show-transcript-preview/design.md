## Context

The claude-garden dashboard connects to a claudewatch WebSocket API that streams session metadata. Session tiles currently show ID, cwd, state, and permission mode. The API now also returns `last_lines` — the last 5 lines from each session's JSONL transcript — on snapshot, session_added, and state_changed events.

Each line in `last_lines` is a JSON object with a `message` property containing `content` (array of blocks) and other fields. The `type` field on the message indicates whether it's a `user` or `assistant` entry.

Example `last_lines` entry:

```json
{
  "cwd": "/Users/jared/code/...",
  "gitBranch": "red",
  "isSidechain": false,
  "message": {
    "content": [{ "text": "Some message text", "type": "text" }]
  },
  "type": "user"
}
```

## Goals / Non-Goals

**Goals:**

- Display a preview of the most recent user or assistant message on each session tile
- Keep the preview concise (single line, truncated)
- Update the preview in real-time as `last_lines` changes via WebSocket events

**Non-Goals:**

- Full transcript viewer or chat history
- Clicking to expand the message
- Rendering rich content (tool use blocks, images) — text only

## Decisions

### 1. Add `last_lines` as raw JSON objects on the Session type

Store `last_lines` as an array of parsed objects on the `Session` interface. The API sends them as part of session data, so they flow naturally through existing event handling.

**Alternative**: Store as raw strings and parse on render — rejected because parsing per-render is wasteful.

### 2. Extract preview with a utility function

Create a `getTranscriptPreview(lastLines)` utility that:

1. Iterates `last_lines` in reverse order
2. Finds the first entry where `type` is `"user"` or `"assistant"`
3. Extracts the first `text` block from `message.content`
4. Returns `{ role: "user" | "assistant", text: string } | null`

**Rationale**: Keeps parsing logic testable and out of the component.

### 3. Render preview in SessionTile with role indicator

Show a small preview line at the bottom of each tile:

- Prefix with role icon/label (e.g., "User:" or "Claude:")
- Truncate text with CSS `line-clamp-2` for up to 2 lines
- Muted styling consistent with existing tile design

### 4. Propagate `last_lines` through existing WebSocket events

The `state_changed` event data object will include `last_lines` alongside the existing `session_id` and `state` fields. The `useClaudeWatch` hook merger already spreads event data into the session — no new event type needed.

## Risks / Trade-offs

- **[`last_lines` may be undefined for older API versions]** → Treat as optional; show no preview when absent
- **[Large text content in preview]** → CSS truncation with `line-clamp` handles this; no JS truncation needed
- **[Non-text content blocks]** → Skip entries that have no `text` block in `message.content`; fall back to next entry
