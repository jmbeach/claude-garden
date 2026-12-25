import { describe, it, expect } from "vitest";
import { sortSessions } from "../../utils/sortSessions";
import type { Session } from "../../types";

function makeSession(
  overrides: Partial<Session> & {
    session_id: string;
    current_state: Session["current_state"];
    last_updated: number | undefined;
  },
): Session {
  return {
    transcript_path: "/tmp/transcript",
    cwd: "/tmp",
    permission_mode: "default",
    tmux_pane: null,
    terminal_app: null,
    last_lines: [],
    ...overrides,
  };
}

describe("cg-7pj0: sortSessions sorts waiting states before active", () => {
  it("places waiting_for_user sessions before active sessions", () => {
    const active = makeSession({
      session_id: "a",
      current_state: "active",
      last_updated: 1000,
    });
    const waiting = makeSession({
      session_id: "b",
      current_state: "waiting_for_user",
      last_updated: 500,
    });

    const result = sortSessions([active, waiting]);

    expect(result[0].session_id).toBe("b");
    expect(result[1].session_id).toBe("a");
  });

  it("places all waiting_for_user sessions before all active sessions regardless of recency", () => {
    const active1 = makeSession({
      session_id: "active1",
      current_state: "active",
      last_updated: 3000,
    });
    const active2 = makeSession({
      session_id: "active2",
      current_state: "active",
      last_updated: 2000,
    });
    const waiting1 = makeSession({
      session_id: "waiting1",
      current_state: "waiting_for_user",
      last_updated: 100,
    });
    const waiting2 = makeSession({
      session_id: "waiting2",
      current_state: "waiting_for_user",
      last_updated: 50,
    });

    const result = sortSessions([active1, active2, waiting1, waiting2]);

    const ids = result.map((s) => s.session_id);
    expect(ids.indexOf("waiting1")).toBeLessThan(ids.indexOf("active1"));
    expect(ids.indexOf("waiting1")).toBeLessThan(ids.indexOf("active2"));
    expect(ids.indexOf("waiting2")).toBeLessThan(ids.indexOf("active1"));
    expect(ids.indexOf("waiting2")).toBeLessThan(ids.indexOf("active2"));
  });
});

describe("cg-21tw: sortSessions sorts waiting states before idle", () => {
  it("places waiting_for_permission sessions before idle sessions", () => {
    const idle = makeSession({
      session_id: "a",
      current_state: "idle",
      last_updated: 1000,
    });
    const waiting = makeSession({
      session_id: "b",
      current_state: "waiting_for_permission",
      last_updated: 500,
    });

    const result = sortSessions([idle, waiting]);

    expect(result[0].session_id).toBe("b");
    expect(result[1].session_id).toBe("a");
  });

  it("places all waiting sessions before all idle sessions regardless of recency", () => {
    const idle1 = makeSession({
      session_id: "idle1",
      current_state: "idle",
      last_updated: 9000,
    });
    const idle2 = makeSession({
      session_id: "idle2",
      current_state: "idle",
      last_updated: 8000,
    });
    const waiting = makeSession({
      session_id: "waiting",
      current_state: "waiting_for_permission",
      last_updated: 1,
    });

    const result = sortSessions([idle1, idle2, waiting]);

    const ids = result.map((s) => s.session_id);
    expect(ids.indexOf("waiting")).toBeLessThan(ids.indexOf("idle1"));
    expect(ids.indexOf("waiting")).toBeLessThan(ids.indexOf("idle2"));
  });
});

describe("cg-4105: sortSessions sorts active before idle", () => {
  it("places active sessions before idle sessions", () => {
    const idle = makeSession({
      session_id: "a",
      current_state: "idle",
      last_updated: 1000,
    });
    const active = makeSession({
      session_id: "b",
      current_state: "active",
      last_updated: 500,
    });

    const result = sortSessions([idle, active]);

    expect(result[0].session_id).toBe("b");
    expect(result[1].session_id).toBe("a");
  });

  it("places all active sessions before all idle sessions regardless of recency", () => {
    const idle1 = makeSession({
      session_id: "idle1",
      current_state: "idle",
      last_updated: 9000,
    });
    const idle2 = makeSession({
      session_id: "idle2",
      current_state: "idle",
      last_updated: 8000,
    });
    const active1 = makeSession({
      session_id: "active1",
      current_state: "active",
      last_updated: 100,
    });
    const active2 = makeSession({
      session_id: "active2",
      current_state: "active",
      last_updated: 50,
    });

    const result = sortSessions([idle1, idle2, active1, active2]);

    const ids = result.map((s) => s.session_id);
    expect(ids.indexOf("active1")).toBeLessThan(ids.indexOf("idle1"));
    expect(ids.indexOf("active1")).toBeLessThan(ids.indexOf("idle2"));
    expect(ids.indexOf("active2")).toBeLessThan(ids.indexOf("idle1"));
    expect(ids.indexOf("active2")).toBeLessThan(ids.indexOf("idle2"));
  });
});

describe("cg-6vyi: sortSessions interleaves waiting sub-states by recency", () => {
  it("interleaves waiting_for_user and waiting_for_permission by last_updated, not by sub-state", () => {
    const waitingUser1 = makeSession({
      session_id: "wu1",
      current_state: "waiting_for_user",
      last_updated: 3000,
    });
    const waitingPerm1 = makeSession({
      session_id: "wp1",
      current_state: "waiting_for_permission",
      last_updated: 2000,
    });
    const waitingUser2 = makeSession({
      session_id: "wu2",
      current_state: "waiting_for_user",
      last_updated: 1000,
    });
    const waitingPerm2 = makeSession({
      session_id: "wp2",
      current_state: "waiting_for_permission",
      last_updated: 500,
    });

    const result = sortSessions([
      waitingPerm2,
      waitingUser2,
      waitingPerm1,
      waitingUser1,
    ]);

    // Expected order by recency: wu1 (3000), wp1 (2000), wu2 (1000), wp2 (500)
    expect(result[0].session_id).toBe("wu1");
    expect(result[1].session_id).toBe("wp1");
    expect(result[2].session_id).toBe("wu2");
    expect(result[3].session_id).toBe("wp2");
  });

  it("does not group all waiting_for_user before all waiting_for_permission", () => {
    const waitingUser = makeSession({
      session_id: "wu",
      current_state: "waiting_for_user",
      last_updated: 1000,
    });
    const waitingPerm = makeSession({
      session_id: "wp",
      current_state: "waiting_for_permission",
      last_updated: 2000,
    });

    const result = sortSessions([waitingUser, waitingPerm]);

    // More recent waiting_for_permission should come first
    expect(result[0].session_id).toBe("wp");
    expect(result[1].session_id).toBe("wu");
  });
});

describe("cg-ygub: sortSessions tie-breaks same-state sessions by recency", () => {
  it("places the more recently updated active session first", () => {
    const olderActive = makeSession({
      session_id: "older",
      current_state: "active",
      last_updated: 1000,
    });
    const newerActive = makeSession({
      session_id: "newer",
      current_state: "active",
      last_updated: 2000,
    });

    const result = sortSessions([olderActive, newerActive]);

    expect(result[0].session_id).toBe("newer");
    expect(result[1].session_id).toBe("older");
  });

  it("places the more recently updated idle session first within idle group", () => {
    const olderIdle = makeSession({
      session_id: "older",
      current_state: "idle",
      last_updated: 100,
    });
    const newerIdle = makeSession({
      session_id: "newer",
      current_state: "idle",
      last_updated: 9999,
    });

    const result = sortSessions([olderIdle, newerIdle]);

    expect(result[0].session_id).toBe("newer");
    expect(result[1].session_id).toBe("older");
  });

  it("places the more recently updated waiting session first within waiting group", () => {
    const olderWaiting = makeSession({
      session_id: "older",
      current_state: "waiting_for_user",
      last_updated: 500,
    });
    const newerWaiting = makeSession({
      session_id: "newer",
      current_state: "waiting_for_user",
      last_updated: 1500,
    });

    const result = sortSessions([olderWaiting, newerWaiting]);

    expect(result[0].session_id).toBe("newer");
    expect(result[1].session_id).toBe("older");
  });
});

describe("sortSessions with missing or unrecognized values", () => {
  const s = (
    session_id: string,
    current_state: Session["current_state"],
    last_updated: number | undefined,
  ) => makeSession({ session_id, current_state, last_updated });
  const ids = (sessions: Session[]) =>
    sortSessions(sessions).map((x) => x.session_id);

  // @spec GRID-ORDER-004
  it("places unrecognized and missing states after idle sessions", () => {
    expect(
      ids([
        s("unknown", "unknown", 9),
        s("waiting", "waiting_for_user", 1),
        s("none", null, 8),
        s("active", "active", 2),
        s("idle", "idle", 3),
      ]),
    ).toEqual(["waiting", "active", "idle", "unknown", "none"]);
  });

  // @spec GRID-ORDER-005
  it("places sessions without a time last within their priority", () => {
    expect(
      ids([
        s("idle-none", "idle", undefined),
        s("idle-old", "idle", 3),
        s("active-none", "active", undefined),
        s("idle-new", "idle", 5),
        s("active-old", "active", 1),
      ]),
    ).toEqual([
      "active-old",
      "active-none",
      "idle-new",
      "idle-old",
      "idle-none",
    ]);
  });
});
