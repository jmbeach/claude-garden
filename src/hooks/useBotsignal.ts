import { useState, useEffect, useEffectEvent } from "react";
import { isKeyRejected } from "../api/keyCheck";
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
  /** Called when botsignal says the token is wrong. Retrying has stopped. */
  onKeyRejected?: () => void;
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

// @spec CONN-SOCK-003, CONN-SOCK-005, CONN-SOCK-006, CONN-SOCK-008, CONN-SOCK-009, CONN-SOCK-010, CONN-SOCK-011
// @spec CONN-KEY-005, CONN-STATUS-001, CONN-LIST-007, CONN-LIST-009, CONN-LIST-010, CONN-LIST-011
export function useBotsignal({
  token,
  host = "127.0.0.1",
  port = 3456,
  onKeyRejected,
}: UseBotsignalOptions): UseBotsignalResult {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [status, setStatus] = useState<ConnectionStatus>("connecting");
  const reportRejectedKey = useEffectEvent(() => onKeyRejected?.());

  useEffect(() => {
    if (!token) return;

    const stopped = new AbortController();
    let ws: WebSocket;
    let retry: ReturnType<typeof setTimeout> | undefined;
    let failures = 0;

    function connect() {
      let opened = false;
      ws = new WebSocket(`ws://${host}:${port}/ws?token=${token}`);

      ws.onopen = () => {
        opened = true;
        failures = 0;
        setStatus("connected");
      };

      ws.onmessage = (ev: MessageEvent) => {
        let event: BotsignalEvent;
        try {
          event = JSON.parse(ev.data);
        } catch {
          return;
        }
        // Valid JSON can still be null.
        switch (event?.event) {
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

      ws.onclose = () => {
        setStatus("reconnecting");
        retry = setTimeout(connect, Math.min(1000 * 2 ** failures, 30000));
        failures += 1;
        // The retry does not wait for the answer, which may never come.
        if (!opened) checkKey();
      };
    }

    async function checkKey() {
      const rejected = await isKeyRejected(
        `http://${host}:${port}`,
        token,
        stopped.signal,
      );
      if (!rejected || stopped.signal.aborted) return;
      stop();
      reportRejectedKey();
    }

    function stop() {
      stopped.abort();
      clearTimeout(retry);
      // The browser reports the close later, when it must have no effect.
      ws.onopen = ws.onmessage = ws.onclose = null;
      ws.close();
    }

    connect();

    return () => {
      stop();
      setSessions([]);
      setStatus("connecting");
    };
  }, [token, host, port]);

  return { sessions, status };
}
