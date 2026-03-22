export type SessionState =
  | "active"
  | "idle"
  | "waiting_for_user"
  | "waiting_for_permission";

export interface TranscriptContentBlock {
  text?: string;
  content?: string;
  type: string;
  input?: { command?: string };
}

export interface TranscriptLine {
  type: string;
  message?: {
    content: string | TranscriptContentBlock[];
  };
  lastPrompt?: string;
  isMeta?: boolean;
  userType?: string;
  [key: string]: unknown;
}

export interface Session {
  session_id: string;
  transcript_path: string;
  cwd: string;
  permission_mode: string;
  tmux_pane: string | null;
  terminal_app: string | null;
  current_state: SessionState;
  last_lines?: TranscriptLine[];
  last_updated: number;
}

export type ConnectionStatus = "connected" | "disconnected" | "reconnecting";

export interface SnapshotEvent {
  event: "snapshot";
  data: { claudes: Session[] };
}

export interface SessionAddedEvent {
  event: "session_added";
  data: { session: Session };
}

export interface SessionRemovedEvent {
  event: "session_removed";
  data: { session_id: string };
}

export interface StateChangedEvent {
  event: "state_changed";
  data: {
    session_id: string;
    state: SessionState;
    last_lines?: TranscriptLine[];
  };
}

export type ClaudeWatchEvent =
  | SnapshotEvent
  | SessionAddedEvent
  | SessionRemovedEvent
  | StateChangedEvent;
