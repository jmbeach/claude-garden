import { render } from "@testing-library/react";
import SessionTile from "../SessionTile";
import type { Session, SessionState } from "../../types";

beforeEach(() => {
  document.documentElement.classList.remove("dark");
  vi.stubGlobal(
    "matchMedia",
    vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
});

function makeSession(state: SessionState): Session {
  return {
    session_id: `test-${state}-session-id`,
    transcript_path: "/tmp/transcript",
    cwd: "/home/user/project",
    permission_mode: "default",
    tmux_pane: null,
    terminal_app: null,
    current_state: state,
    last_updated: Date.now(),
  };
}

// =============================================================================
// cg-yul4: Status indicator visibility in dark mode
// =============================================================================
describe("cg-yul4: Status indicator dark mode visibility", () => {
  const states: { state: SessionState; expectedColor: string }[] = [
    { state: "active", expectedColor: "blue" },
    { state: "idle", expectedColor: "green" },
    { state: "waiting_for_user", expectedColor: "amber" },
    { state: "waiting_for_permission", expectedColor: "orange" },
  ];

  states.forEach(({ state, expectedColor }) => {
    it(`${state} indicator has dark mode classes for visibility`, () => {
      document.documentElement.classList.add("dark");

      const { container } = render(
        <SessionTile session={makeSession(state)} />,
      );
      const indicator = container.querySelector(
        '[data-testid="state-indicator"]',
      ) as HTMLElement;

      expect(indicator).not.toBeNull();

      // The indicator should have dark variant classes to ensure visibility on dark backgrounds
      const classes = indicator.className;
      expect(classes).toMatch(/dark:/);

      // Should still reference the expected color for this state
      expect(classes).toContain(expectedColor);
    });
  });
});
