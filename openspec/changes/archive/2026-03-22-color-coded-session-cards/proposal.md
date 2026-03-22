## Why

Session cards currently use only a small colored dot to indicate state, making it hard to scan the dashboard at a glance. Color-coding the entire card by state (waiting, active, idle) provides immediate visual feedback. Additionally, idle sessions should visually fade over time so users can quickly distinguish freshly-idle sessions from stale ones. Displaying the last-update timestamp completes the picture by giving users precise recency information.

## What Changes

- Color the entire session card background/border based on session state:
  - **Waiting** (`waiting_for_user`, `waiting_for_permission`): Orange tint
  - **Active**: Blue tint
  - **Idle**: Green tint that fades over time — vibrant green when freshly idle, gradually dimming, reverting to the default card color (white/dark) after 20 minutes
- Add a human-readable "last updated" timestamp to each session card
- Update the state indicator dot colors to align with the new card color scheme

## Capabilities

### New Capabilities

- `state-color-cards`: Color-coded card backgrounds and borders based on session state, including time-based idle fade
- `last-update-timestamp`: Display of last-update timestamp on session cards

### Modified Capabilities

- (none — existing specs are unaffected at the requirements level)

## Impact

- `src/components/SessionTile.tsx` — primary changes for card coloring and timestamp display
- `src/types.ts` — no schema changes needed (`last_updated` already exists on sessions)
- `src/index.css` — may need CSS custom properties or keyframes for the idle fade effect
- `src/hooks/useClaudeWatch.ts` — no changes needed (`last_updated` already tracked)
- Tests in `src/components/__tests__/` will need updates for new visual behavior
