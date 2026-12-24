---
parent: high-level-design
prefix: CONN
---

# Connection

## Context and Design Philosophy

`connection` is the only part of the dashboard that talks to botsignal. It keeps one WebSocket open, turns the events that arrive into a list of sessions, and sends requests back. Everything else in the dashboard receives that list and trusts it.

The list is a copy of what botsignal reports. `connection` does not infer, correct, or enrich session data. When botsignal leaves a value out, it stays absent, and the component that displays it decides what to show.

## The API key

botsignal requires an API key. A form asks for it when none is saved. Submitting the form saves the key in the browser and connects, and later visits connect with the saved key straight away.

**Disconnect** forgets the saved key, closes the connection, empties the session list, and returns to the form.

## Connection lifecycle

```mermaid
stateDiagram-v2
    [*] --> NoKey
    NoKey --> Connecting: key submitted or found
    Connecting --> Connected: socket opens
    Connecting --> Reconnecting: botsignal unreachable
    Connecting --> NoKey: key rejected
    Connected --> Reconnecting: socket closes
    Reconnecting --> Connected: socket opens
    Reconnecting --> NoKey: key rejected
    Connected --> NoKey: Disconnect
    Reconnecting --> NoKey: Disconnect
```

The socket opens at `ws://127.0.0.1:3456/ws` with the key as the `token` query parameter, because browsers cannot set headers on a WebSocket.

**Retrying.** Whenever the socket closes, for any reason other than the user disconnecting or changing the key, the dashboard retries. The first retry comes after one second and each later delay doubles, up to thirty seconds. A successful connection resets the delay.

**Ending a connection.** When the user disconnects, changes the key, or leaves the page, the socket is abandoned as well as closed. Browsers report the close afterwards, and by then nothing from that socket may schedule a retry or change the list.

**Telling a bad key from a missing daemon.** Browsers report both the same way: the socket closes without opening. When that happens, the dashboard asks botsignal's status endpoint with the same key. If botsignal answers `401`, the key is wrong: the dashboard forgets it and returns to the form with a message saying so. With any other result, including no answer, it keeps the key and goes on retrying, so a passing fault never costs the user their key.

The current status is always visible: connecting, connected, or reconnecting.

## Keeping the session list

| Event | Effect on the list |
|---|---|
| `snapshot` | Replaces the whole list |
| `session_added` | Adds the session, or replaces the one with the same ID |
| `session_updated` | Replaces the session with the same ID, or adds it |
| `state_changed` | Changes only that session's state and last-updated time |
| `session_removed` | Removes the session |

botsignal announces a session again when it restarts or resumes, so an ID that is already present is normal.

A message that cannot be read, or an event with an unknown name, is ignored. A newer botsignal can then add events without breaking the dashboard.

After reconnecting, botsignal sends a fresh `snapshot`, which corrects anything missed while disconnected. Until it arrives, the previous list stays on screen beside the reconnecting status.

**Last-updated times** come from botsignal, converted from its text format to a number. `state_changed` carries no time, so its arrival time is used instead.

## Requests to botsignal

Requests go to `http://127.0.0.1:3456` with the key as a bearer token. Each reports only whether it succeeded: a refusal and a network failure look the same to the caller, which decides how to show it.

- **Navigate** asks botsignal to focus a session's terminal pane.

## Decisions & Alternatives

| Decision | Chosen | Alternatives Considered | Rationale |
|---|---|---|---|
| Where connection logic lives | One custom React hook | A state library such as Zustand | A library is more than a single data source needs, and a hook keeps the logic isolated and testable |
| Close codes | Retry whatever the close code | Retry only on abnormal codes | botsignal restarting is routine, and the user should not have to refresh the page after it |
| Detecting a rejected key | Ask the status endpoint after a failed connection | Retry forever; check the key before every connection | Retrying forever looks the same as a stopped daemon. Checking first adds a request to every connection for a rare case |
| Source of last-updated times | botsignal's time whenever it sends one | The browser's time on every live event | Order and age then match what botsignal reports, before and after a reconnect |
| Address of botsignal | Fixed at `127.0.0.1:3456` | Host and port fields on the form | It matches botsignal's default, and a second field would complicate setup for a rare need |
| Where the key is stored | Browser local storage | Asking on every visit | Pasting a key on each visit defeats a dashboard meant to stay open. botsignal listens only on the local machine by default |

## Open Questions & Future Decisions

### Deferred

1. botsignal sends `state_changed`, with only an ID and a state, for changes reported by agent hooks and for pinning. The transcript and pin status shown here are then out of date until a `session_updated` or `snapshot` arrives. If botsignal sent `session_updated` for every change, `state_changed` could be dropped (botsignal backlog `bts-pyz`).
2. botsignal plans to replace the WebSocket with Server-Sent Events read through `fetch` (botsignal backlog `bts-rkm`). The key would then travel in a header and a wrong one would be refused directly, so the separate check against the status endpoint could go. Only this component would change.
3. botsignal's port can be changed in its settings, but the dashboard cannot follow it.

## Relies on

Every owner here is [botsignal](https://github.com/jmbeach/botsignal), whose decisions are published in its `docs/intent/`. All are unpinned: the tests here use hand-written events and responses.

- The list is built from the event stream (`websocket` § Snapshot and event frames, WS-015 to WS-022).
- Missed events are recovered from a fresh snapshot (`websocket` § Lag recovery and lifecycle, WS-023).
- Session fields and their absent values are read as the registry records them (`session-registry` § The `Session` record, REG-001 to REG-003).
- The key is sent in the form each endpoint accepts, and a refusal is recognized by its response (`websocket` § The `/ws` endpoint, WS-012 and WS-014; `auth` § Bearer middleware, AUTH-012 and AUTH-016).
- Navigate requests rely on what the endpoint does with a session and its pane (`session-registry` § Navigation, REG-029 and REG-030).

## References

- [High-level design](../../high-level-design.md): the thin client tenet, updates are pushed, no server of its own, and agent-specific knowledge stays at the edges.
