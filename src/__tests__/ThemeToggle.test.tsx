import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

// --- localStorage mock ---

const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string): string | null => store[key] ?? null),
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

const matchMediaMock = vi.fn((query: string) => ({
  matches: false,
  media: query,
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
  onchange: null,
  addListener: vi.fn(),
  removeListener: vi.fn(),
  dispatchEvent: vi.fn(),
}));

beforeEach(() => {
  localStorageMock.clear();
  vi.stubGlobal("localStorage", localStorageMock);
  vi.stubGlobal("matchMedia", matchMediaMock);
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  vi.restoreAllMocks();
});

// =============================================================================
// cg-6wfs: Theme toggle button in App header
// =============================================================================
describe("cg-6wfs: Theme toggle button", () => {
  it("renders a theme toggle button in the header", () => {
    // Simulate a stored token so the header (with toggle) is shown
    localStorageMock.getItem.mockImplementation((key: string) =>
      key === "claude-garden-token" ? "test-token" : null,
    );

    render(<App />);

    const toggleButton = screen.getByTestId("theme-toggle");
    expect(toggleButton).toBeInTheDocument();
  });

  it("clicking the toggle switches between light and dark mode", async () => {
    const user = userEvent.setup();
    localStorageMock.getItem.mockImplementation((key: string) =>
      key === "claude-garden-token" ? "test-token" : null,
    );

    render(<App />);

    const toggleButton = screen.getByTestId("theme-toggle");

    // Initially light mode
    expect(document.documentElement.classList.contains("dark")).toBe(false);

    await user.click(toggleButton);

    // After click, should be dark mode
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    await user.click(toggleButton);

    // After second click, back to light mode
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("shows moon icon in light mode and sun icon in dark mode", () => {
    localStorageMock.getItem.mockImplementation((key: string) => {
      if (key === "claude-garden-token") return "test-token";
      if (key === "claude-garden-theme") return "light";
      return null;
    });

    render(<App />);

    // In light mode, should show moon icon (click to go dark)
    expect(screen.getByTestId("moon-icon")).toBeInTheDocument();
    expect(screen.queryByTestId("sun-icon")).not.toBeInTheDocument();
  });

  it("shows sun icon when in dark mode", () => {
    localStorageMock.getItem.mockImplementation((key: string) => {
      if (key === "claude-garden-token") return "test-token";
      if (key === "claude-garden-theme") return "dark";
      return null;
    });

    render(<App />);

    // In dark mode, should show sun icon (click to go light)
    expect(screen.getByTestId("sun-icon")).toBeInTheDocument();
    expect(screen.queryByTestId("moon-icon")).not.toBeInTheDocument();
  });
});
