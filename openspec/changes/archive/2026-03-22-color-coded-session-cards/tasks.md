## 1. Utilities

- [x] 1.1 Create `formatRelativeTime(timestamp: number): string` utility in `src/utils/formatRelativeTime.ts` — returns "just now", "Nm ago", "Nh ago", or absolute date
- [x] 1.2 Add unit tests for `formatRelativeTime` covering all scenarios (< 60s, minutes, hours, > 24h)

## 2. Server Timestamp Fix

- [x] 2.1 Update `useClaudeWatch` snapshot handler to parse server-provided `last_updated` ISO string via `new Date(s.last_updated).getTime()` instead of overwriting with `Date.now()`

## 3. Card Color System

- [x] 3.1 Define HSL color constants at top of `SessionTile.tsx` for each state (active=blue, waiting=orange, idle=green, default) in both light and dark themes, covering background and border
- [x] 3.2 Add `useTheme()` call in `SessionTile` and compute inline `style={{ backgroundColor, borderColor }}` based on session state and theme
- [x] 3.3 Add idle fade logic — compute `t = clamp(elapsed / 1200000, 0, 1)`, apply quadratic ease-out `intensity = 1 - t²`, lerp HSL channels between green tint and default card color for both background and border
- [x] 3.4 Update the state indicator dot colors to align (blue for active, green for idle, orange for waiting)

## 4. Shared Timer

- [x] 4.1 Add a single `setInterval` (30s) in `SessionGrid` that increments a `tick` state counter, passed to `SessionTile` to trigger synchronized re-renders for fade and timestamp updates

## 5. Timestamp Display

- [x] 5.1 Add the relative timestamp display to `SessionTile` using `formatRelativeTime(session.last_updated)`, positioned at the very bottom of the card below all other content

## 6. Testing

- [x] 6.1 Add/update tests for `SessionTile` to verify correct inline background/border styles for each state
- [x] 6.2 Add tests for idle fade behavior (fresh idle vs. stale idle styling, quadratic curve)
- [x] 6.3 Add tests for timestamp display on session cards
