## 1. Type Updates

- [ ] 1.1 Add `last_updated: number` field to the `Session` interface in `src/types.ts`

## 2. Timestamp Tracking

- [ ] 2.1 Set `last_updated` to `Date.now()` on each session in the `snapshot` event handler in `useClaudeWatch.ts`
- [ ] 2.2 Set `last_updated` to `Date.now()` on the new session in the `session_added` event handler
- [ ] 2.3 Update `last_updated` to `Date.now()` on the affected session in the `state_changed` event handler

## 3. Sorting Logic

- [ ] 3.1 Create a `sortSessions` utility function that sorts by state priority (waiting=0, active=1, idle=2) then by `last_updated` descending
- [ ] 3.2 Apply `sortSessions` via `useMemo` in `SessionGrid` before rendering

## 4. Testing

- [ ] 4.1 Verify existing tests still pass with the new `last_updated` field
- [ ] 4.2 Manually verify sort order: waiting cards appear first, active second, idle last
