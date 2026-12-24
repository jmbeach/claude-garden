import { renderHook, act } from "@testing-library/react";
import { useClaudeWatch } from "../useClaudeWatch";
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

// Omits last_updated by default, as the server may, so tests can verify the hook sets it.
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
// cg-mmm2: useClaudeWatch connects via WebSocket
// =============================================================================
describe("cg-mmm2: useClaudeWatch WebSocket connection lifecycle", () => {
  it("connects to the correct WebSocket URL with the provided token", () => {
    renderHook(() => useClaudeWatch({ token: "my-token" }));

    expect(MockWebSocket.instances).toHaveLength(1);
    expect(lastWs().url).toBe("ws://127.0.0.1:3456/ws?token=my-token");
  });

  it('reports "connected" status after WebSocket opens', () => {
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
    });

    expect(result.current.status).toBe("connected");
  });

  it('reports "disconnected" status before connection opens', () => {
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

    expect(result.current.status).toBe("disconnected");
  });

  it("closes the WebSocket on unmount", () => {
    const { unmount } = renderHook(() => useClaudeWatch({ token: "tok" }));
    const ws = lastWs();

    unmount();

    expect(ws.close).toHaveBeenCalled();
  });

  it("does not connect when no token is provided", () => {
    renderHook(() => useClaudeWatch({ token: "" }));

    expect(MockWebSocket.instances).toHaveLength(0);
  });
});

// =============================================================================
// cg-tfkt: useClaudeWatch processes WebSocket events
// =============================================================================
describe("cg-tfkt: useClaudeWatch event processing", () => {
  it("snapshot event replaces the entire session state", () => {
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
// cg-r5qb: useClaudeWatch auto-reconnect
// =============================================================================
describe("cg-r5qb: useClaudeWatch auto-reconnect", () => {
  it("reconnects when the WebSocket closes unexpectedly", () => {
    renderHook(() => useClaudeWatch({ token: "tok" }));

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
    renderHook(() => useClaudeWatch({ token: "tok" }));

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
    renderHook(() => useClaudeWatch({ token: "tok" }));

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
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
// cg-at22: state_changed event updates last_lines
// =============================================================================
describe("cg-at22: useClaudeWatch state_changed with last_lines", () => {
  it("updates session last_lines when state_changed event includes last_lines", () => {
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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

    const lastLines = [
      {
        type: "assistant",
        message: { content: [{ text: "Hello world", type: "text" }] },
      },
    ];

    act(() => {
      lastWs().simulateMessage({
        event: "state_changed",
        data: { session_id: "target", state: "idle", last_lines: lastLines },
      });
    });

    expect(result.current.sessions[0].last_lines).toEqual(lastLines);
  });
});

// =============================================================================
// cg-c64d: useClaudeWatch sets last_updated on snapshot sessions
// =============================================================================
describe("cg-c64d: useClaudeWatch sets last_updated on snapshot sessions", () => {
  it("each session has a last_updated field set to a number after snapshot event", () => {
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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

    expect(typeof result.current.sessions[0].last_updated).toBe("number");
    expect(typeof result.current.sessions[1].last_updated).toBe("number");
  });
});

// =============================================================================
// cg-gt22: useClaudeWatch updates last_updated on state_changed
// =============================================================================
describe("cg-gt22: useClaudeWatch updates last_updated on state_changed", () => {
  it("updates last_updated to a newer timestamp when state_changed event is received", () => {
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
// cg-ttb1: useClaudeWatch sets last_updated on session_added
// =============================================================================
describe("cg-ttb1: useClaudeWatch sets last_updated on session_added", () => {
  it("new session has last_updated set to a number after session_added event", () => {
    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: { claudes: [] },
      });
    });

    act(() => {
      lastWs().simulateMessage({
        event: "session_added",
        data: { session: makeSession({ session_id: "new-sess" }) },
      });
    });

    const newSession = result.current.sessions.find(
      (s: Session) => s.session_id === "new-sess",
    );
    expect(newSession).toBeTruthy();
    expect(typeof newSession!.last_updated).toBe("number");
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

    const { result } = renderHook(() => useClaudeWatch({ token: "tok" }));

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
