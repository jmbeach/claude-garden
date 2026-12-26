---
parent: high-level-design
prefix: GRID
---

# Grid

## Context and Design Philosophy

`grid` decides where each session appears. It takes the session list from `connection`, puts the sessions that need the user first, and lays their cards out. What a card looks like belongs to `card`.

## Order

Sessions are ordered by how much they need the user:

1. waiting for the user, or for a permission
2. active
3. idle
4. any other state, or none

Both kinds of waiting count equally, because either one has stopped a session until the user acts.

Within a group, the most recently updated session comes first. Sessions with no last-updated time come after those that have one.

The order is worked out again whenever the list changes, so a card moves as soon as its session's state does.

## Layout

Cards fill a grid of one column in a narrow window, two in a medium one, and three in a wide one. Cards in the same row share the height of the tallest, so rows stay even when some sessions have a transcript preview and others do not.

## When there are no cards

An empty list has two meanings, and the dashboard tells them apart:

- **Connected:** botsignal has reported no sessions, so the grid says there are none.
- **Not connected:** nothing is known yet, so the grid says it is waiting for botsignal.

Claiming there are no sessions while disconnected would show the user something botsignal never said.

## Keeping ages current

Cards show things that change with time alone, such as how long ago a session was updated. One timer in the grid refreshes all cards every thirty seconds, so they change together.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Kinds of waiting | Equal priority, ordered by recency | Permission requests above questions | Both block the session equally, and ranking them would bury the newer one |
| Unrecognized states | Shown last | Hidden; treated as idle | Something unrecognized never hides a session, and calling it idle would claim something botsignal did not say |
| Where sorting happens | In the browser | In botsignal | Order is presentation, and different clients may want different orders |
| Refresh timer | One, in the grid | One per card | Per-card timers would drift apart and multiply with the number of sessions |

## Open Questions & Future Decisions

### Deferred

1. Whether a pinned session outranks a waiting one, once pinning is designed.

## Relies on

- Order uses each session's state and last-updated time as `connection` supplies them, including absent values (`connection` § Keeping the session list, CONN-DATA-001 to CONN-DATA-004). Pinned by "moves a card as soon as its session changes" and "shows a session that arrives with nothing but its ID" in `src/__tests__/LiveSessions.test.tsx`.
- The empty message depends on the connection status (`connection` § Connection lifecycle, CONN-STATUS-001 to CONN-STATUS-003). Pinned by "says there are no sessions only once botsignal has connected" in `src/__tests__/LiveSessions.test.tsx`.

## References

- [High-level design](../../high-level-design.md): the attention over completeness tenet, and agent-specific knowledge stays at the edges.
