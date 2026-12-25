import { useState, useEffect, useRef, useCallback } from "react";
import type {
  Session,
  SessionPayload,
  ConnectionStatus,
  BotsignalEvent,
} from "../types";

interface UseBotsignalOptions {
  token: string;
  host?: string;
  port?: number;
}

interface UseBotsignalResult {
  sessions: Session[];
  status: ConnectionStatus;
}

// @spec CONN-DATA-001, CONN-DATA-002, CONN-DATA-004
function toSession(payload: SessionPayload): Session {
  const time = Date.parse(payload.last_updated ?? "");
  return { ...payload, last_updated: Number.isNaN(time) ? undefined : time };
}

export function useBotsignal({
  token,
  host = "127.0.0.1",
  port = 3456,
}: UseBotsignalOptions): UseBotsignalResult {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const attemptRef = useRef(0);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  const connect = useCallback(() => {
    const ws = new WebSocket(`ws://${host}:${port}/ws?token=${token}`);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus("connected");
      attemptRef.current = 0;
    };

    ws.onmessage = (ev: MessageEvent) => {
      let event: BotsignalEvent;
      try {
        event = JSON.parse(ev.data);
      } catch {
        return;
      }
      switch (event.event) {
        case "snapshot":
          setSessions(event.data.claudes.map(toSession));
          break;
        case "session_added":
        case "session_updated": {
          // @spec CONN-LIST-002, CONN-LIST-003, CONN-LIST-004, CONN-LIST-005
          const session = toSession(event.data.session);
          setSessions((prev) => [
            ...prev.filter((s) => s.session_id !== session.session_id),
            session,
          ]);
          break;
        }
        case "session_removed":
          setSessions((prev) =>
            prev.filter((s) => s.session_id !== event.data.session_id),
          );
          break;
        case "state_changed":
          setSessions((prev) =>
            prev.map((s) =>
              s.session_id === event.data.session_id
                ? {
                    ...s,
                    current_state: event.data.state,
                    last_updated: Date.now(),
                  }
                : s,
            ),
          );
          break;
      }
    };

    ws.onclose = (ev: CloseEvent) => {
      if (ev.code !== 1000) {
        setStatus("reconnecting");
        const delay = Math.min(1000 * Math.pow(2, attemptRef.current), 30000);
        attemptRef.current += 1;
        timeoutRef.current = setTimeout(() => {
          connect();
        }, delay);
      } else {
        setStatus("disconnected");
      }
    };
  }, [token, host, port]);

  useEffect(() => {
    if (!token) return;

    connect();

    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [token, host, port, connect]);

  return { sessions, status };
}
