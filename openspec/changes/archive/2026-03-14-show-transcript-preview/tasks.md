## 1. Types & Data Model

- [ ] 1.1 Add `TranscriptLine` interface to `src/types.ts` with `type`, `message.content`, and other fields
- [ ] 1.2 Add optional `last_lines?: TranscriptLine[]` property to `Session` interface
- [ ] 1.3 Add `last_lines` to `StateChangedEvent` data type

## 2. Preview Utility

- [ ] 2.1 Create `src/utils/getTranscriptPreview.ts` returning `{ role: "user" | "assistant", text: string } | null`
- [ ] 2.2 Implement reverse iteration over `last_lines` to find most recent user/assistant entry with a text block

## 3. WebSocket Hook

- [ ] 3.1 Verify `useClaudeWatch` propagates `last_lines` from `snapshot` and `session_added` events (should work via spread)
- [ ] 3.2 Update `state_changed` handler to merge `last_lines` into session state

## 4. Session Tile UI

- [ ] 4.1 Call `getTranscriptPreview` in `SessionTile` with `session.last_lines`
- [ ] 4.2 Render preview with role label ("User:" / "Claude:") and `line-clamp-2` truncation
- [ ] 4.3 Style preview with muted text, dark mode support, consistent with existing tile design
- [ ] 4.4 Render nothing when preview is null (no empty space)

## 5. Testing

- [ ] 5.1 Add unit tests for `getTranscriptPreview` (assistant message, user message, no matches, missing text blocks)
- [ ] 5.2 Update `SessionTile` tests to verify preview rendering and absence
