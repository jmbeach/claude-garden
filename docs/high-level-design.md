# High-Level Design: Bot Garden

## Problem

Someone running several coding agent sessions at once, usually across tmux panes, cannot tell what each one is doing without switching to it. Sessions that are waiting for an answer or a permission sit idle until they happen to be noticed.

## Approach

Bot Garden is a single-page web dashboard that shows every running agent session as a card and updates as sessions change. It gets its data from [botsignal](https://github.com/jmbeach/botsignal), a daemon on the same machine that tracks sessions and streams their changes over a WebSocket. Bot Garden decides how sessions are presented. botsignal decides what is true about them, including which agents are supported. Today that is Claude Code.

## Target Users

A developer running multiple coding agent sessions on their own computer, with the dashboard open in a browser beside their terminals. They want to know at a glance which session needs them, and to get to it quickly.

## Goals

- A session waiting for the user is visible without scrolling past sessions that are not.
- A change in a session appears on its card without a page refresh.
- Enough of each session's recent activity is visible to decide whether to go to it.
- Going from a card to that session's terminal takes one click.
- Setup is one step once botsignal is running: paste an API key.
- When botsignal supports another agent, such as Codex, its sessions appear here with little or no change to the dashboard.

## Non-Goals

- **Affecting agent sessions.** The dashboard never changes what an agent is doing: it does not send prompts, answer questions, or grant permissions. It may ask botsignal to change what botsignal itself tracks, or to focus a session's terminal.
- **History and analytics.** Only current sessions are shown, and nothing about them is stored.
- **Remote daemons.** The dashboard connects only to botsignal on the same machine.
- **Mobile-first layout.** Narrow windows work, but the design targets a desktop browser.

## Tenets

- **Attention over completeness.** Prefer making the sessions that need the user stand out over giving every session or detail equal weight.
- **Thin client over self-sufficient client.** Prefer adding session knowledge to botsignal and displaying it here over deriving or storing it in the browser.

## System Design

```mermaid
flowchart LR
    B[botsignal daemon] -- session events --> C[connection]
    C -- requests --> B
    C -- sessions --> G[grid]
    G -- one session --> K[card]
    T[transcript] -- preview text --> K
    H[theme] -- light or dark --> K
```

| Component | Responsibility |
|---|---|
| `connection` | The API key, the WebSocket and its reconnection, turning events into the current list of sessions, connection status, and requests sent to botsignal |
| `grid` | Which order sessions appear in, how cards are laid out, the empty state, and the shared refresh timer |
| `card` | How one session looks: state colors, idle fade, permission mode, last-updated time, and the Navigate button |
| `transcript` | Which part of a session's recent transcript to show, and how that text is presented |
| `theme` | Light and dark modes, the saved choice, and following the system setting |

All session data enters through `connection`. The other components receive it and never talk to botsignal themselves.

`theme` owns which mode is active. Each component owns how it looks in that mode.

## Key Design Decisions

### Agent-specific knowledge stays at the edges

Agents differ in how they record transcripts and what permission modes they have. botsignal translates every agent's transcript into one common format, so the dashboard holds no per-agent transcript readers. Only `card` knows the names of permission modes, because labelling them is presentation. `connection`, `grid`, `transcript`, and `theme` treat every session alike.

botsignal does not yet offer the common format, so `transcript` reads the Claude Code format that botsignal passes through.

Something unrecognized never hides a session. A card with an unknown permission mode shows the mode's raw name, and one with an unreadable transcript shows no preview.

Two alternatives were rejected. A reader in the dashboard for each agent would need less from botsignal, but every new agent would mean a change here and in any other client. Building around Claude Code and generalizing later would let its details spread through every component.

### Updates are pushed, never polled

Session changes arrive over a WebSocket that botsignal keeps open. Polling its status endpoint would be simpler to recover from failures, but a waiting session would show up late or the daemon would be queried constantly. The cost is that the dashboard must handle every event botsignal sends and reconnect when the stream drops.

### No server of its own

The dashboard is static files running in the browser, talking directly to botsignal. A server in between could hold the API key more safely, but would be another process to run and secure for a tool used by one person on one machine. The key is therefore kept in the browser's local storage, which is acceptable because botsignal listens only on the local machine by default.

### Plain React state

Sessions live in one React hook and are passed down as props. There is a single source of data and a shallow component tree, so a state library would add a dependency without simplifying anything.

## Relies on

- `connection` reads botsignal's events and session fields, and calls its HTTP endpoints. Published in `docs/intent/` in the [botsignal repository](https://github.com/jmbeach/botsignal). Unpinned: tests use hand-written events, so a new or changed event in botsignal goes unnoticed here.

## Success Metrics

The dashboard is working if its user finds waiting sessions there rather than by cycling through terminals. It is failing if:

- a card shows a state or preview that differs from what botsignal currently reports;
- a waiting session appears below one that is not waiting;
- the user has to refresh the page to trust what it shows;
- supporting another agent requires more here than labels for its permission modes.

## References

- [botsignal](https://github.com/jmbeach/botsignal): the daemon that supplies all session data.
