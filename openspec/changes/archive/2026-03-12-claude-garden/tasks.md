## 1. Project Setup

- [ ] 1.1 Initialize React + TypeScript project with Vite
- [ ] 1.2 Install and configure Tailwind CSS
- [ ] 1.3 Define TypeScript types for claudewatch WebSocket messages and session data

## 2. WebSocket Connection

- [ ] 2.1 Create `useClaudeWatch` hook with WebSocket connect/disconnect lifecycle
- [ ] 2.2 Implement event parsing for snapshot, session_added, session_removed, and state_changed events
- [ ] 2.3 Add auto-reconnect with exponential backoff on connection loss
- [ ] 2.4 Expose connection status (connected, disconnected, reconnecting) from the hook

## 3. Token Input & Persistence

- [ ] 3.1 Build token input form component with host/port fields (defaulting to 127.0.0.1:3456)
- [ ] 3.2 Implement localStorage persistence for token and connection settings
- [ ] 3.3 Auto-connect on load when a stored token exists

## 4. Session Grid & Tiles

- [ ] 4.1 Build SessionTile component displaying session ID, cwd, permission mode, and state indicator
- [ ] 4.2 Implement state color mapping (active→green, idle→gray, waiting_for_user→amber, waiting_for_permission→orange)
- [ ] 4.3 Build SessionGrid component with responsive grid layout
- [ ] 4.4 Add empty state message when no sessions exist

## 5. Connection Status UI

- [ ] 5.1 Add connection status banner (connected/disconnected/reconnecting)
- [ ] 5.2 Add disconnect/reconnect and clear token controls

## 6. Integration & Polish

- [ ] 6.1 Wire up App component: token screen → connected dashboard flow
- [ ] 6.2 Verify real-time updates work end-to-end with a running claudewatch daemon
