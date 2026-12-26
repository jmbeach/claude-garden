export type SessionState =
  | "active"
  | "idle"
  | "waiting_for_user"
  | "waiting_for_permission";

/** A session as the dashboard holds it. Absent values are null or undefined. */
export interface Session {
  session_id: string;
  transcript_path: string | null;
  cwd: string | null;
  permission_mode: string | null;
  tmux_pane: string | null;
  terminal_app: string | null;
  /** A `SessionState`, or any other name botsignal gives. */
  current_state: string | null;
  /** Latest transcript entries, oldest first, in the agent's own format. */
  last_lines?: unknown[] | null;
  /** Milliseconds since the epoch. */
  last_updated?: number;
}

/** A session as botsignal sends it. */
export type SessionPayload = Omit<Session, "last_updated"> & {
  last_updated?: string | null;
};

export type ConnectionStatus = "connected" | "disconnected" | "reconnecting";

export interface SnapshotEvent {
  event: "snapshot";
  data: { claudes: SessionPayload[] };
}

export interface SessionAddedEvent {
  event: "session_added";
  data: { session: SessionPayload };
}

export interface SessionUpdatedEvent {
  event: "session_updated";
  data: { session: SessionPayload };
}

export interface SessionRemovedEvent {
  event: "session_removed";
  data: { session_id: string };
}

export interface StateChangedEvent {
  event: "state_changed";
  data: {
    session_id: string;
    state: string;
  };
}

export type BotsignalEvent =
  | SnapshotEvent
  | SessionAddedEvent
  | SessionUpdatedEvent
  | SessionRemovedEvent
  | StateChangedEvent;
