# Connection Specs

Design: [connection-design.md](connection-design.md)

## API key

- [x] **CONN-KEY-001**: While no API key is saved, the dashboard shall show a form asking for one.
- [x] **CONN-KEY-002**: When the user submits an API key, the dashboard shall save it in the browser and connect to botsignal with it.
- [x] **CONN-KEY-003**: When the page loads with a saved API key, the dashboard shall connect to botsignal without asking for the key.
- [x] **CONN-KEY-004**: When the user clicks Disconnect, the dashboard shall forget the saved API key and show the API key form.
- [x] **CONN-KEY-005**: If botsignal answers `401` when asked whether it accepts the API key, then the dashboard shall forget the key and show the API key form with a message that the key was rejected.

## Socket

- [x] **CONN-SOCK-001**: When connecting, the dashboard shall open a WebSocket to `ws://127.0.0.1:3456/ws` with the API key as the `token` query parameter.
- [x] **CONN-SOCK-002**: While there is no API key, the dashboard shall not open a WebSocket.
- [x] **CONN-SOCK-003**: When the current WebSocket closes, whatever its close code, the dashboard shall schedule a retry, unless botsignal has rejected the API key.
- [x] **CONN-SOCK-004**: When scheduling WebSocket retries, the dashboard shall wait one second before the first and double the wait before each later one.
- [x] **CONN-SOCK-005**: When scheduling a WebSocket retry, the dashboard shall wait no more than thirty seconds.
- [x] **CONN-SOCK-006**: When a WebSocket opens, the dashboard shall reset the wait before the next retry to one second.
- [x] **CONN-SOCK-007**: When the API key is removed or changed, or the page is closed, the dashboard shall close its WebSocket.
- [x] **CONN-SOCK-008**: When a WebSocket that the dashboard itself closed later reports a message or a close, the dashboard shall ignore it.
- [x] **CONN-SOCK-009**: When a WebSocket closes without ever having opened, the dashboard shall ask botsignal's status endpoint whether it accepts the API key.
- [x] **CONN-SOCK-010**: If botsignal's status endpoint gives any result other than `401`, including no answer, then the dashboard shall keep the key and continue retrying.
- [x] **CONN-SOCK-011**: When the API key is removed or changed, or the page is closed, the dashboard shall cancel any scheduled WebSocket retry.

## Status

- [x] **CONN-STATUS-001**: While the first connection with an API key has not yet opened or failed, the dashboard shall show the status as connecting.
- [x] **CONN-STATUS-002**: While the WebSocket is open, the dashboard shall show the status as connected.
- [x] **CONN-STATUS-003**: While waiting to retry or retrying a WebSocket connection, the dashboard shall show the status as reconnecting.

## Session list

- [x] **CONN-LIST-001**: When a `snapshot` event arrives, the dashboard shall replace the whole session list with the sessions in it.
- [x] **CONN-LIST-002**: When a `session_added` event arrives for a session ID not in the list, the dashboard shall add that session.
- [x] **CONN-LIST-003**: When a `session_added` event arrives for a session ID already in the list, the dashboard shall replace that session.
- [x] **CONN-LIST-004**: When a `session_updated` event arrives for a session ID already in the list, the dashboard shall replace that session.
- [x] **CONN-LIST-005**: When a `session_updated` event arrives for a session ID not in the list, the dashboard shall add that session.
- [x] **CONN-LIST-006**: When a `state_changed` event arrives for a session ID in the list, the dashboard shall change only that session's state and last-updated time.
- [x] **CONN-LIST-007**: If a `state_changed` event arrives for a session ID not in the list, then the dashboard shall leave the list unchanged.
- [x] **CONN-LIST-008**: When a `session_removed` event arrives, the dashboard shall remove the session with that ID from the list.
- [x] **CONN-LIST-009**: If a WebSocket message is not valid JSON or names an unknown event, then the dashboard shall ignore it and keep the connection open.
- [x] **CONN-LIST-010**: While reconnecting, the dashboard shall keep showing the last known session list.
- [x] **CONN-LIST-011**: When the API key is forgotten or changed, the dashboard shall empty the session list.

## Session data

- [x] **CONN-DATA-001**: When a session in a `snapshot` event has a last-updated time, the dashboard shall use that time.
- [x] **CONN-DATA-002**: When a session in a `session_added` or `session_updated` event has a last-updated time, the dashboard shall use that time.
- [x] **CONN-DATA-003**: When a `state_changed` event arrives, the dashboard shall use its arrival time as the session's last-updated time.
- [x] **CONN-DATA-004**: If botsignal sends a session without a value for a field, or with a last-updated time that cannot be read, then the dashboard shall treat that value as absent rather than substitute one.

## Requests

- [x] **CONN-REQ-001**: When asked to navigate to a session, `connection` shall send `POST /navigate` to botsignal with the session ID and the API key as a bearer token.
- [x] **CONN-REQ-002**: If botsignal refuses a navigate request, then `connection` shall report to its caller that the request failed.
- [x] **CONN-REQ-003**: If a navigate request gets no answer from botsignal, then `connection` shall report to its caller that the request failed.
