## 1. API Helper

- [ ] 1.1 Create `src/api/navigate.ts` with a `navigateToSession(baseUrl, token, sessionId)` function that sends `POST /navigate` with bearer auth and returns success/error status

## 2. Component Changes

- [ ] 2.1 Thread `token` and API base URL props from `App.tsx` through `SessionGrid.tsx` to `SessionTile.tsx`
- [ ] 2.2 Add a navigate icon button to the `SessionTile` header row (next to session ID)
- [ ] 2.3 Hide/disable the navigate button when `session.tmux_pane` is absent or token is unavailable
- [ ] 2.4 Wire the button's onClick to call `navigateToSession` and show transient success/error state on the button

## 3. Testing

- [ ] 3.1 Add tests for the navigate API helper (mock fetch, verify request shape and error handling)
- [ ] 3.2 Add tests for SessionTile navigate button rendering (visible when tmux_pane present, hidden when absent)
