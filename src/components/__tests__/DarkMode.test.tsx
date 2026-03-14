import { render, screen } from "@testing-library/react";
import SessionTile from "../SessionTile";
import SessionGrid from "../SessionGrid";
import ConnectionStatus from "../ConnectionStatus";
import { TokenInput } from "../TokenInput";
import type { Session } from "../../types";

// --- localStorage mock ---

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      store = {};
    }),
    get _store() {
      return store;
    },
  };
})();

beforeEach(() => {
  localStorageMock.clear();
  vi.stubGlobal("localStorage", localStorageMock);
});

afterEach(() => {
  vi.restoreAllMocks();
});

const mockSession: Session = {
  session_id: "abc1234-5678-90ef",
  transcript_path: "/tmp/transcript",
  cwd: "/home/user/project",
  permission_mode: "default",
  tmux_pane: null,
  terminal_app: null,
  current_state: "active",
};

// =============================================================================
// cg-b6j2: Dark mode CSS classes on components
// =============================================================================
describe("cg-b6j2: Dark mode CSS classes", () => {
  describe("SessionTile dark variant classes", () => {
    it("has dark variant class for card background", () => {
      const { container } = render(<SessionTile session={mockSession} />);
      const card = container.firstElementChild as HTMLElement;
      // Should have dark:bg-gray-800/85 or similar dark background class
      const classes = card.className;
      expect(classes).toMatch(/dark:bg-/);
    });

    it("has dark variant class for text colors", () => {
      const { container } = render(<SessionTile session={mockSession} />);
      const html = container.innerHTML;
      // Should contain dark:text- classes for text elements
      expect(html).toMatch(/dark:text-/);
    });

    it("has dark variant class for border", () => {
      const { container } = render(<SessionTile session={mockSession} />);
      const card = container.firstElementChild as HTMLElement;
      const classes = card.className;
      expect(classes).toMatch(/dark:border-/);
    });
  });

  describe("SessionGrid empty state dark classes", () => {
    it("has dark text classes in empty state", () => {
      const { container } = render(<SessionGrid sessions={[]} />);
      const html = container.innerHTML;
      // Empty state text should have dark variant classes
      expect(html).toMatch(/dark:text-/);
    });
  });

  describe("ConnectionStatus dark variant classes", () => {
    it("has dark variant classes for connected status", () => {
      const { container } = render(<ConnectionStatus status="connected" />);
      const html = container.innerHTML;
      expect(html).toMatch(/dark:/);
    });
  });

  describe("TokenInput dark variant classes", () => {
    it("has dark variant classes on the form", () => {
      const onConnect = vi.fn();
      const { container } = render(<TokenInput onConnect={onConnect} />);
      const html = container.innerHTML;
      // Form inputs and labels should have dark variant classes
      expect(html).toMatch(/dark:/);
    });
  });
});
