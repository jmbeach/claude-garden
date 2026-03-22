import { useState, useEffect, useRef, useCallback } from "react";
import type { Session, ConnectionStatus, ClaudeWatchEvent } from "../types";

interface UseClaudeWatchOptions {
  token: string;
  host?: string;
  port?: number;
}

interface UseClaudeWatchResult {
  sessions: Session[];
  status: ConnectionStatus;
}

export function useClaudeWatch({
  token,
  host = "127.0.0.1",
  port = 3456,
}: UseClaudeWatchOptions): UseClaudeWatchResult {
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
      let event: ClaudeWatchEvent;
      try {
        event = JSON.parse(ev.data);
      } catch {
        return;
      }
      switch (event.event) {
        case "snapshot":
          setSessions(
            event.data.claudes.map((s) => ({
              ...s,
              last_updated: s.last_updated
                ? new Date(s.last_updated as unknown as string).getTime() ||
                  Date.now()
                : Date.now(),
            })),
          );
          break;
        case "session_added":
          setSessions((prev) => [
            ...prev,
            { ...event.data.session, last_updated: Date.now() },
          ]);
          break;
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
                    ...(event.data.last_lines !== undefined && {
                      last_lines: event.data.last_lines,
                    }),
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
