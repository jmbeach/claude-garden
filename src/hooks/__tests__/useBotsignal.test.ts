import { renderHook, act } from "@testing-library/react";
import { useBotsignal } from "../useBotsignal";
import type { Session } from "../../types";

// --- Mock WebSocket ---

class MockWebSocket {
  static instances: MockWebSocket[] = [];

  url: string;
  onopen: ((ev: Event) => void) | null = null;
  onclose: ((ev: CloseEvent) => void) | null = null;
  onmessage: ((ev: MessageEvent) => void) | null = null;
  onerror: ((ev: Event) => void) | null = null;
  readyState = 0; // CONNECTING
  close = vi.fn(() => {
    this.readyState = 3; // CLOSED
  });

  constructor(url: string) {
    this.url = url;
    this.readyState = 0;
    MockWebSocket.instances.push(this);
  }

  simulateOpen() {
    this.readyState = 1; // OPEN
    this.onopen?.(new Event("open"));
  }

  simulateMessage(data: unknown) {
    this.onmessage?.(
      new MessageEvent("message", { data: JSON.stringify(data) }),
    );
  }

  simulateClose(code = 1006, reason = "") {
    this.readyState = 3;
    this.onclose?.({ code, reason, wasClean: code === 1000 } as CloseEvent);
  }

  simulateError() {
    this.onerror?.(new Event("error"));
  }
}

function lastWs(): MockWebSocket {
  return MockWebSocket.instances[MockWebSocket.instances.length - 1];
}

// Replace global WebSocket
beforeEach(() => {
  MockWebSocket.instances = [];
  vi.stubGlobal("WebSocket", MockWebSocket);
  vi.useFakeTimers();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

// --- Helpers ---

// Omits last_updated by default, as the server may.
const makeSession = (overrides: Partial<Session> = {}): Session =>
  ({
    session_id: "sess-1",
    transcript_path: "/tmp/transcript.json",
    cwd: "/home/user/project",
    permission_mode: "default",
    tmux_pane: null,
    terminal_app: "iTerm2",
    current_state: "active",
    ...overrides,
  }) as Session;

// =============================================================================
// cg-mmm2: useBotsignal connects via WebSocket
// =============================================================================
describe("cg-mmm2: useBotsignal WebSocket connection lifecycle", () => {
  it("connects to the correct WebSocket URL with the provided token", () => {
    renderHook(() => useBotsignal({ token: "my-token" }));

    expect(MockWebSocket.instances).toHaveLength(1);
    expect(lastWs().url).toBe("ws://127.0.0.1:3456/ws?token=my-token");
  });

  it('reports "connected" status after WebSocket opens', () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
    });

    expect(result.current.status).toBe("connected");
  });

  it('reports "disconnected" status before connection opens', () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    expect(result.current.status).toBe("disconnected");
  });

  it("closes the WebSocket on unmount", () => {
    const { unmount } = renderHook(() => useBotsignal({ token: "tok" }));
    const ws = lastWs();

    unmount();

    expect(ws.close).toHaveBeenCalled();
  });

  it("does not connect when no token is provided", () => {
    renderHook(() => useBotsignal({ token: "" }));

    expect(MockWebSocket.instances).toHaveLength(0);
  });
});

// =============================================================================
// cg-tfkt: useBotsignal processes WebSocket events
// =============================================================================
describe("cg-tfkt: useBotsignal event processing", () => {
  it("snapshot event replaces the entire session state", () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: {
          claudes: [
            makeSession({ session_id: "a" }),
            makeSession({ session_id: "b" }),
          ],
        },
      });
    });

    expect(result.current.sessions).toHaveLength(2);
    expect(result.current.sessions.map((s: Session) => s.session_id)).toEqual([
      "a",
      "b",
    ]);
  });

  it("snapshot replaces previous sessions entirely", () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: { claudes: [makeSession({ session_id: "old" })] },
      });
    });

    act(() => {
      lastWs().simulateMessage({
        event: "snapshot",
        data: { claudes: [makeSession({ session_id: "new" })] },
      });
    });

    expect(result.current.sessions).toHaveLength(1);
    expect(result.current.sessions[0].session_id).toBe("new");
  });

  it("session_added event adds a new session", () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: { claudes: [makeSession({ session_id: "existing" })] },
      });
    });

    act(() => {
      lastWs().simulateMessage({
        event: "session_added",
        data: { session: makeSession({ session_id: "new-sess" }) },
      });
    });

    expect(result.current.sessions).toHaveLength(2);
    expect(
      result.current.sessions.find((s: Session) => s.session_id === "new-sess"),
    ).toBeTruthy();
  });

  it("session_removed event removes a session by id", () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: {
          claudes: [
            makeSession({ session_id: "keep" }),
            makeSession({ session_id: "remove-me" }),
          ],
        },
      });
    });

    act(() => {
      lastWs().simulateMessage({
        event: "session_removed",
        data: { session_id: "remove-me" },
      });
    });

    expect(result.current.sessions).toHaveLength(1);
    expect(result.current.sessions[0].session_id).toBe("keep");
  });

  it("state_changed event updates the current_state of a session", () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: {
          claudes: [
            makeSession({ session_id: "target", current_state: "active" }),
          ],
        },
      });
    });

    act(() => {
      lastWs().simulateMessage({
        event: "state_changed",
        data: { session_id: "target", state: "idle" },
      });
    });

    expect(result.current.sessions[0].current_state).toBe("idle");
  });
});

// =============================================================================
// cg-r5qb: useBotsignal auto-reconnect
// =============================================================================
describe("cg-r5qb: useBotsignal auto-reconnect", () => {
  it("reconnects when the WebSocket closes unexpectedly", () => {
    renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
    });

    const initialCount = MockWebSocket.instances.length;

    act(() => {
      lastWs().simulateClose(1006, "abnormal");
    });

    // Advance past the first reconnect delay
    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(MockWebSocket.instances.length).toBeGreaterThan(initialCount);
  });

  it("does not reconnect on a clean close (code 1000)", () => {
    renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
    });

    const initialCount = MockWebSocket.instances.length;

    act(() => {
      lastWs().simulateClose(1000, "normal");
    });

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(MockWebSocket.instances.length).toBe(initialCount);
  });

  it("uses exponential backoff for reconnect attempts", () => {
    renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
    });

    // First unexpected close
    act(() => {
      lastWs().simulateClose(1006);
    });

    const countAfterClose = MockWebSocket.instances.length;

    // Advance 1s — first backoff should trigger (base delay ~1s)
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    const countAfterFirst = MockWebSocket.instances.length;
    expect(countAfterFirst).toBe(countAfterClose + 1);

    // Simulate that reconnect also fails
    act(() => {
      lastWs().simulateClose(1006);
    });

    // Advance 1s — second backoff should be longer, so no new connection yet
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(MockWebSocket.instances.length).toBe(countAfterFirst + 0);

    // Advance another 1s (total 2s for second attempt)
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(MockWebSocket.instances.length).toBe(countAfterFirst + 1);
  });

  it('sets status to "reconnecting" while reconnecting', () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
    });

    expect(result.current.status).toBe("connected");

    act(() => {
      lastWs().simulateClose(1006);
    });

    expect(result.current.status).toBe("reconnecting");
  });
});

// =============================================================================
// cg-gt22: useBotsignal updates last_updated on state_changed
// =============================================================================
describe("cg-gt22: useBotsignal updates last_updated on state_changed", () => {
  it("updates last_updated to a newer timestamp when state_changed event is received", () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: {
          claudes: [
            makeSession({
              session_id: "target",
              current_state: "active",
              last_updated: new Date().toISOString() as unknown as number,
            }),
          ],
        },
      });
    });

    const initialLastUpdated = result.current.sessions[0]
      .last_updated as number;

    act(() => {
      vi.advanceTimersByTime(100);
      lastWs().simulateMessage({
        event: "state_changed",
        data: { session_id: "target", state: "idle" },
      });
    });

    expect(result.current.sessions[0].last_updated).toBeGreaterThan(
      initialLastUpdated,
    );
  });
});

// =============================================================================
// cg-2ufz: Snapshot event preserves server last_updated
// =============================================================================
describe("cg-2ufz: Snapshot event preserves server last_updated", () => {
  it("parses ISO string last_updated from server instead of overwriting with Date.now()", () => {
    // Fix current time so Date.now() is known and distinct from the server timestamp
    vi.setSystemTime(new Date("2026-03-22T00:00:00Z"));

    const serverIsoTimestamp = "2026-03-21T19:42:39.501137746+00:00";
    const expectedLastUpdated = new Date(serverIsoTimestamp).getTime();

    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: {
          claudes: [
            makeSession({
              session_id: "server-sess",
              last_updated: serverIsoTimestamp as unknown as number,
            }),
          ],
        },
      });
    });

    // The hook must parse the ISO string, NOT overwrite with Date.now()
    expect(result.current.sessions[0].last_updated).toBe(expectedLastUpdated);

    // Sanity check: the parsed value should NOT equal the mocked current time
    expect(result.current.sessions[0].last_updated).not.toBe(
      new Date("2026-03-22T00:00:00Z").getTime(),
    );
  });
});

describe("useBotsignal full-session events", () => {
  const SERVER_TIME = "2026-03-21T19:42:39.501Z";

  function connectWith(claudes: Session[]) {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));
    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({ event: "snapshot", data: { claudes } });
    });
    const send = (event: string, session: Partial<Session>) =>
      act(() => {
        lastWs().simulateMessage({
          event,
          data: { session: makeSession(session) },
        });
      });
    return { result, send };
  }

  // @spec CONN-LIST-003
  it("replaces a session that is added again", () => {
    const { result, send } = connectWith([makeSession({ cwd: "/old" })]);

    send("session_added", { cwd: "/new" });

    expect(result.current.sessions).toHaveLength(1);
    expect(result.current.sessions[0].cwd).toBe("/new");
  });

  // @spec CONN-LIST-004
  it("replaces the whole session on session_updated", () => {
    const { result, send } = connectWith([
      makeSession({ session_id: "other" }),
      makeSession(),
    ]);
    const last_lines = [{ type: "assistant", message: { content: "Done" } }];

    send("session_updated", {
      current_state: "idle",
      permission_mode: "plan",
      last_lines,
    });

    expect(result.current.sessions).toHaveLength(2);
    expect(
      result.current.sessions.find((s) => s.session_id === "sess-1"),
    ).toMatchObject({
      current_state: "idle",
      permission_mode: "plan",
      last_lines,
    });
  });

  // @spec CONN-LIST-005
  it("adds an unknown session on session_updated", () => {
    const { result, send } = connectWith([]);

    send("session_updated", { session_id: "late" });

    expect(result.current.sessions.map((s) => s.session_id)).toEqual(["late"]);
  });

  // @spec CONN-DATA-002
  it.each(["session_added", "session_updated"])(
    "uses botsignal's time on %s",
    (event) => {
      const { result, send } = connectWith([]);

      send(event, { last_updated: SERVER_TIME as unknown as number });

      expect(result.current.sessions[0].last_updated).toBe(
        Date.parse(SERVER_TIME),
      );
    },
  );

  // @spec CONN-DATA-004
  it.each([undefined, null, "not a time"])(
    "leaves a last-updated time of %s absent",
    (time) => {
      const last_updated = time as unknown as number;
      const { result, send } = connectWith([makeSession({ last_updated })]);
      send("session_added", { session_id: "added", last_updated });

      expect(result.current.sessions.map((s) => s.last_updated)).toEqual([
        undefined,
        undefined,
      ]);
    },
  );
});
