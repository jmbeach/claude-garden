# Card Specs

Design: [card-design.md](card-design.md)

## Identity

- [x] **CARD-ID-001**: The card shall show a shortened form of the session ID.
- [ ] **CARD-ID-002**: The card shall show the last three parts of the session's folder path, and the full path on hover.
- [x] **CARD-ID-003**: If a session has no folder, then the card shall show "Unknown folder" in its place.

## State

- [x] **CARD-STATE-001**: The card shall label the session's state in words.
- [x] **CARD-STATE-002**: The card shall show a dot that is amber for a session waiting for the user, orange for one waiting for a permission, blue for an active one, and green for an idle one.
- [x] **CARD-STATE-003**: While a session is waiting for the user or for a permission, the card shall be orange.
- [x] **CARD-STATE-004**: While a session is active, the card shall be blue.
- [ ] **CARD-STATE-005**: The card shall color waiting sessions more strongly than sessions in any other state, in both light and dark themes.
- [x] **CARD-STATE-006**: If the dashboard does not recognize a session's state, then the card shall be neutral, with a gray dot and the state's name from botsignal as its label.
- [x] **CARD-STATE-007**: If a session has no state, then the card shall be neutral, with a gray dot and the label "Unknown".
- [ ] **CARD-STATE-008**: While the dark theme is in use, the card shall use dark versions of its state colors.

## Idle fade

- [x] **CARD-FADE-001**: While a session is idle, the card shall fade from green to neutral over the twenty minutes after its last-updated time.
- [x] **CARD-FADE-002**: If an idle session has no last-updated time, then the card shall be neutral.

## Permission mode

- [x] **CARD-MODE-001**: Where the dashboard knows a session's permission mode, the card shall show a badge with a short label for it.
- [x] **CARD-MODE-002**: If the dashboard does not know a session's permission mode, then the card shall show a badge with the mode's name from botsignal.
- [x] **CARD-MODE-003**: If a session has no permission mode, then the card shall show no badge.

## Age

- [x] **CARD-AGE-001**: While less than a minute has passed since a session's last-updated time, the card shall show "just now".
- [x] **CARD-AGE-002**: While between one minute and twenty-four hours have passed since a session's last-updated time, the card shall show its age in whole minutes, or in whole hours from one hour on.
- [x] **CARD-AGE-003**: While twenty-four hours or more have passed since a session's last-updated time, the card shall show the date of that time.
- [x] **CARD-AGE-004**: If a session has no last-updated time, then the card shall show no age.

## Preview

- [x] **CARD-PREVIEW-001**: Where `transcript` supplies a preview for a session, the card shall show it.
- [x] **CARD-PREVIEW-002**: If `transcript` supplies no preview for a session, then the card shall leave out the preview area.

## Navigate

- [x] **CARD-NAV-001**: Where a session has a terminal pane, the card shall show a Navigate button.
- [x] **CARD-NAV-002**: If a session has no terminal pane, then the card shall show no Navigate button.
- [x] **CARD-NAV-003**: When the user clicks Navigate, the card shall ask `connection` to navigate to that session.
- [ ] **CARD-NAV-004**: If a navigate request fails, then the card shall say so on the button for a few seconds, and then let the user try again.
