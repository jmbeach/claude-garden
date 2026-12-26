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

const fetchMock = vi.fn<typeof fetch>();

// Replace global WebSocket and fetch. By default the status endpoint never answers.
beforeEach(() => {
  MockWebSocket.instances = [];
  vi.stubGlobal("WebSocket", MockWebSocket);
  fetchMock.mockReset().mockReturnValue(new Promise(() => {}));
  vi.stubGlobal("fetch", fetchMock);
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

  // @spec CONN-STATUS-001
  it('reports "connecting" status before connection opens', () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));

    expect(result.current.status).toBe("connecting");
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

  // @spec CONN-SOCK-003
  it("reconnects on a clean close (code 1000)", () => {
    renderHook(() => useBotsignal({ token: "tok" }));

    act(() => {
      lastWs().simulateOpen();
    });

    const initialCount = MockWebSocket.instances.length;

    act(() => {
      lastWs().simulateClose(1000, "normal");
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(MockWebSocket.instances.length).toBe(initialCount + 1);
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

describe("useBotsignal retry timing", () => {
  const failAndWait = (ms: number) => {
    act(() => lastWs().simulateClose());
    act(() => void vi.advanceTimersByTime(ms));
  };

  // @spec CONN-SOCK-005
  it("never waits more than thirty seconds", () => {
    renderHook(() => useBotsignal({ token: "tok" }));
    [1000, 2000, 4000, 8000, 16000].forEach(failAndWait);
    expect(MockWebSocket.instances).toHaveLength(6);

    for (const count of [6, 7]) {
      failAndWait(29999);
      expect(MockWebSocket.instances).toHaveLength(count);
      act(() => void vi.advanceTimersByTime(1));
      expect(MockWebSocket.instances).toHaveLength(count + 1);
    }
  });

  // @spec CONN-SOCK-006
  it("goes back to a one second wait after a connection opens", () => {
    renderHook(() => useBotsignal({ token: "tok" }));
    [1000, 2000, 4000].forEach(failAndWait);
    act(() => lastWs().simulateOpen());
    const count = MockWebSocket.instances.length;

    failAndWait(1000);

    expect(MockWebSocket.instances).toHaveLength(count + 1);
  });
});

describe("useBotsignal ending a connection", () => {
  const hook = () =>
    renderHook(({ token }) => useBotsignal({ token }), {
      initialProps: { token: "old" },
    });
  type Hook = ReturnType<typeof hook>;
  const snapshot = (session_id: string) => ({
    event: "snapshot",
    data: { claudes: [makeSession({ session_id })] },
  });
  const endings: [string, (h: Hook) => void, number][] = [
    ["removed", (h) => h.rerender({ token: "" }), 1],
    ["changed", (h) => h.rerender({ token: "new" }), 2],
    ["dropped by leaving the page", (h) => h.unmount(), 1],
  ];

  // @spec CONN-SOCK-008
  it.each(endings)(
    "ignores the old socket after the key is %s",
    (_, end, sockets) => {
      const h = hook();
      const old = lastWs();
      act(() => old.simulateOpen());
      end(h);
      const before = h.result.current;

      act(() => {
        old.simulateMessage(snapshot("ghost"));
        old.simulateClose(1005);
      });
      act(() => void vi.advanceTimersByTime(60000));

      expect(h.result.current).toEqual(before);
      expect(MockWebSocket.instances).toHaveLength(sockets);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  // @spec CONN-SOCK-011
  it.each(endings)(
    "cancels a scheduled retry after the key is %s",
    (_, end, sockets) => {
      const h = hook();
      act(() => lastWs().simulateOpen());
      act(() => lastWs().simulateClose());
      end(h);

      act(() => void vi.advanceTimersByTime(60000));

      expect(MockWebSocket.instances).toHaveLength(sockets);
    },
  );

  // @spec CONN-LIST-011, CONN-STATUS-001
  it.each(["", "new"])(
    'empties the list and starts over when the key becomes "%s"',
    (token) => {
      const h = hook();
      act(() => {
        lastWs().simulateOpen();
        lastWs().simulateMessage(snapshot("a"));
      });

      h.rerender({ token });

      expect(h.result.current).toEqual({ sessions: [], status: "connecting" });
    },
  );
});

describe("useBotsignal checking the key", () => {
  const start = () => {
    const onKeyRejected = vi.fn();
    const h = renderHook(
      ({ token }) => useBotsignal({ token, onKeyRejected }),
      { initialProps: { token: "tok" } },
    );
    return { ...h, onKeyRejected };
  };
  const close = () => act(async () => lastWs().simulateClose());
  const wait = (ms: number) =>
    act(async () => void (await vi.advanceTimersByTimeAsync(ms)));

  // @spec CONN-SOCK-009
  it("asks the status endpoint when a socket closes without opening", async () => {
    start();
    await close();

    expect(fetchMock).toHaveBeenCalledExactlyOnceWith(
      "http://127.0.0.1:3456/status",
      expect.objectContaining({ headers: { Authorization: "Bearer tok" } }),
    );
  });

  // @spec CONN-SOCK-009
  it("does not ask when the socket had opened", async () => {
    start();
    act(() => lastWs().simulateOpen());
    await close();

    expect(fetchMock).not.toHaveBeenCalled();
  });

  // @spec CONN-KEY-005, CONN-SOCK-003
  it("reports a 401 and stops retrying", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 401 }));
    const { onKeyRejected } = start();
    await close();
    await wait(60000);

    expect(onKeyRejected).toHaveBeenCalledOnce();
    expect(MockWebSocket.instances).toHaveLength(1);
  });

  // @spec CONN-SOCK-010
  it.each<[string, () => Promise<Response>]>([
    ["200", async () => new Response(null, { status: 200 })],
    ["403", async () => new Response(null, { status: 403 })],
    ["500", async () => new Response(null, { status: 500 })],
    ["a network failure", () => Promise.reject(new TypeError("failed"))],
    ["no answer", () => new Promise(() => {})],
  ])("keeps the key and retries after %s", async (_, answer) => {
    fetchMock.mockImplementation(answer);
    const { result, onKeyRejected } = start();
    await close();
    expect(result.current.status).toBe("reconnecting");
    await wait(1000);
    await close();
    await wait(2000);

    expect(MockWebSocket.instances).toHaveLength(3);
    expect(onKeyRejected).not.toHaveBeenCalled();
  });

  // @spec CONN-KEY-005
  it("ignores an answer about a key that has since changed", async () => {
    let answer!: (r: Response) => void;
    fetchMock.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { rerender, onKeyRejected } = start();
    await close();
    rerender({ token: "new" });

    await act(async () => answer(new Response(null, { status: 401 })));

    expect(onKeyRejected).not.toHaveBeenCalled();
  });
});

describe("useBotsignal keeping the list", () => {
  const connected = () => {
    const { result } = renderHook(() => useBotsignal({ token: "tok" }));
    act(() => {
      lastWs().simulateOpen();
      lastWs().simulateMessage({
        event: "snapshot",
        data: { claudes: [makeSession()] },
      });
    });
    return result;
  };

  // @spec CONN-LIST-007
  it("ignores state_changed for an unknown session", () => {
    const result = connected();
    const before = result.current.sessions;

    act(() =>
      lastWs().simulateMessage({
        event: "state_changed",
        data: { session_id: "unknown", state: "idle" },
      }),
    );

    expect(result.current.sessions).toEqual(before);
  });

  // @spec CONN-LIST-009
  it.each(["not json", "", "null", "42", '{"event":"new_thing","data":{}}'])(
    "ignores the message %j and stays connected",
    (data) => {
      const result = connected();
      const before = result.current;

      act(() => lastWs().onmessage?.(new MessageEvent("message", { data })));

      expect(result.current).toEqual(before);
      expect(lastWs().close).not.toHaveBeenCalled();
    },
  );

  // @spec CONN-LIST-010
  it("keeps the last known list until a new snapshot arrives", () => {
    const result = connected();
    const before = result.current.sessions;

    act(() => lastWs().simulateClose());
    expect(result.current).toEqual({
      sessions: before,
      status: "reconnecting",
    });

    act(() => void vi.advanceTimersByTime(1000));
    act(() => lastWs().simulateClose());
    expect(result.current.sessions).toEqual(before);
  });
});
