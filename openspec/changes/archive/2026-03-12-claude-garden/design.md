## Context

Claude Garden is a greenfield single-page web application. It connects to a locally-running claudewatch daemon via WebSocket to display all active Claude Code sessions in real time. The claudewatch daemon already exposes a WebSocket API at `ws://127.0.0.1:3456/ws?token=<API_KEY>` that streams session lifecycle events.

## Goals / Non-Goals

**Goals:**
- Provide a real-time dashboard of all Claude Code sessions
- Show session state at a glance (active, idle, waiting_for_user, waiting_for_permission)
- Zero-polling architecture — all updates via WebSocket push
- Simple setup — open in a browser, enter API key, see sessions

**Non-Goals:**
- Controlling or interacting with sessions (read-only display)
- Persisting session history or analytics
- Supporting remote (non-loopback) claudewatch connections
- Mobile-optimized layout (desktop-first)

## Decisions

### Frontend framework: React + Vite
React with Vite for fast development and HMR. Lightweight for a single-page dashboard. TypeScript for type safety on the WebSocket message types.

**Alternatives considered:** Plain HTML/JS (too manual for reactive state), Next.js (SSR unnecessary for a local dashboard).

### Styling: Tailwind CSS
Utility-first CSS for rapid grid layout and state-based styling. No component library needed for this scope.

### WebSocket management: Custom hook
A `useClaudeWatch` React hook that manages the WebSocket lifecycle — connect, reconnect, parse events, and expose session state. This keeps WebSocket logic isolated and testable.

**Alternatives considered:** A state management library like Zustand (overkill for a single data source).

### Connection flow: Token input screen
On first load, show a simple form to enter the API key and optional host/port. Store in localStorage for convenience. No server-side component needed.

### Session tile state colors
Map session states to visual indicators:
- `active` → green
- `idle` → gray
- `waiting_for_user` → yellow/amber
- `waiting_for_permission` → orange

## Risks / Trade-offs

- **[WebSocket disconnection]** → Auto-reconnect with exponential backoff; show a connection status banner when disconnected
- **[Token stored in localStorage]** → Acceptable since claudewatch only binds to loopback; document the security model
- **[Many sessions]** → Grid layout handles scaling naturally; no pagination needed for realistic session counts
