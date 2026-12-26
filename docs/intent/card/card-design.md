---
parent: high-level-design
prefix: CARD
---

# Card

## Context and Design Philosophy

A card shows one session. From across the grid its color says whether the session needs the user. Up close, its text says which session it is and what it is doing. One click goes to its terminal.

`card` decides what a session looks like. Where the card sits belongs to `grid`, and the preview text belongs to `transcript`.

## What a card shows

| Item | Shown as | When botsignal does not supply it |
|---|---|---|
| State | Colored dot, label, and card color | Neutral color, labeled "Unknown" |
| Session ID | First seven characters | Always supplied |
| Folder | Last three parts of the path, with the full path on hover | "Unknown folder" |
| Permission mode | Badge | No badge |
| Recent activity | Preview from `transcript` | No preview |
| Last-updated time | Age | No age |
| Navigate button | Button | No button when there is no terminal pane |

A missing value never stops a card from showing the rest. The last three parts of a path are enough to tell apart worktrees whose folders share a name.

## State colors

| State | Dot | Card |
|---|---|---|
| Waiting for the user | Amber | Orange |
| Waiting for a permission | Orange | Orange |
| Active | Blue | Blue |
| Idle | Green | Green, fading to neutral |
| Any other state | Gray | Neutral |

Both kinds of waiting share a card color, because both mean "act on this one"; the dot and label tell them apart. Waiting is the strongest color in both themes, so it stands out from the other cards.

A state the dashboard does not recognize is labeled with the name botsignal gave it.

### Idle fade

A session that has just finished is worth a look, and one that finished long ago is not. An idle card starts green and fades to neutral over twenty minutes, slowly at first and then faster. An idle session with no last-updated time is shown fully faded, since nothing suggests that it finished recently.

## Permission modes

The badge gives each mode it knows a short label and its own color. A mode it does not know is shown under the name botsignal gave it, in a neutral color, so another agent's modes appear without a change here. The names of the known modes are Claude Code's, and this is the only component that knows them.

## Age

The age reads "just now" for the first minute, then whole minutes, then whole hours. From twenty-four hours on it is a date, because by then the exact time no longer helps the user choose a session.

## Navigate

The button asks `connection` to focus the session's terminal pane. When it works the user is looking at their terminal, so the card reports nothing. When the request fails, the button says so for a few seconds and can then be used again.

botsignal accepts the request even if focusing the pane then fails, so an accepted request is not proof that the terminal came forward. Announcing success could therefore be wrong.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Color of waiting cards | One color for both kinds | A color for each | The first question is whether to act; which action comes second, and the dot and label answer it |
| Fade basis | Time since the last update | Time since the page saw the session become idle | It survives a page refresh |
| Unknown permission modes | Shown under botsignal's name | Hidden; shown as the default mode | The user still learns the mode, and nothing false is claimed |
| Result of Navigate | Only failures are reported | Report success as well | Success is visible in the terminal, and botsignal's answer cannot confirm it |

## Open Questions & Future Decisions

### Deferred

1. Showing the git branch and the tmux window name, which botsignal supplies when it knows them.
2. Reporting that a pane could not be focused, which needs botsignal to say so.

## Relies on

- Session values arrive as botsignal sent them, with missing ones left absent (`connection` § Keeping the session list, CONN-DATA-001 to CONN-DATA-004). Pinned by "shows a session that arrives with nothing but its ID" in `src/__tests__/LiveSessions.test.tsx`.
- Every card reads the page's one current theme (`theme` § One theme for the whole page, THEME-PAGE-001). Pinned by "changes every card's theme after cards have come and gone" in `src/__tests__/LiveSessions.test.tsx`.
- A failed navigate request is reported to the caller (`connection` § Requests to botsignal, CONN-REQ-002 and CONN-REQ-003). Pinned by "says on the card when botsignal refuses" and "says on the card when botsignal does not answer" in `src/__tests__/LiveSessions.test.tsx`.
- Ages and fades stay current because the grid refreshes all cards (`grid` § Keeping ages current, GRID-REFRESH-001). Pinned by "brings every card's age up to date together, on one timer" in `src/components/__tests__/SessionGrid.test.tsx`.
- botsignal accepts a navigate request even when focusing the pane fails ([botsignal](https://github.com/jmbeach/botsignal) `session-registry` § Navigation, REG-029). Unpinned.

## References

- [High-level design](../../high-level-design.md): the attention over completeness tenet, and agent-specific knowledge stays at the edges.
