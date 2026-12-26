# Grid Specs

Design: [grid-design.md](grid-design.md)

## Order

- [x] **GRID-ORDER-001**: The grid shall place sessions that are waiting for the user or for a permission before active sessions, and active sessions before idle ones.
- [x] **GRID-ORDER-002**: The grid shall give sessions waiting for the user and sessions waiting for a permission the same priority.
- [x] **GRID-ORDER-003**: Where sessions have the same priority, the grid shall place the most recently updated first.
- [x] **GRID-ORDER-004**: If a session has no state, or a state the dashboard does not recognize, then the grid shall place it after all idle sessions.
- [x] **GRID-ORDER-005**: If a session has no last-updated time, then the grid shall place it after the sessions of the same priority that have one.
- [x] **GRID-ORDER-006**: When a session's state or last-updated time changes, the grid shall move its card to its new place without a page refresh.

## Layout

- [x] **GRID-LAYOUT-001**: The grid shall show one card for each session in the session list.
- [x] **GRID-LAYOUT-002**: The grid shall lay cards out in one, two, or three columns, with more columns in wider windows.
- [x] **GRID-LAYOUT-003**: The grid shall give all cards in a row the height of the tallest card in that row.

## Empty list

- [x] **GRID-EMPTY-001**: While connected to botsignal with an empty session list, the grid shall say that there are no active sessions.
- [x] **GRID-EMPTY-002**: While not connected to botsignal with an empty session list, the grid shall say that it is waiting for botsignal.

## Refresh

- [x] **GRID-REFRESH-001**: While sessions are shown, the grid shall refresh all cards together every thirty seconds, using a single timer.
