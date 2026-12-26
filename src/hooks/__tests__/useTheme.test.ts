import { renderHook, act } from "@testing-library/react";
import { useTheme } from "../useTheme";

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

// --- matchMedia mock ---

let matchMediaListener: ((e: { matches: boolean }) => void) | null = null;
let systemPrefersDark = false;

const matchMediaMock = vi.fn((query: string) => ({
  matches: query === "(prefers-color-scheme: dark)" ? systemPrefersDark : false,
  media: query,
  addEventListener: vi.fn(
    (_event: string, cb: (e: { matches: boolean }) => void) => {
      matchMediaListener = cb;
    },
  ),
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
  systemPrefersDark = false;
  matchMediaListener = null;
  document.documentElement.classList.remove("dark");
});

afterEach(() => {
  vi.restoreAllMocks();
});

// =============================================================================
// cg-xv6n: useTheme hook
// =============================================================================
describe("cg-xv6n: useTheme hook", () => {
  it("toggleTheme switches between light and dark", () => {
    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe("light");

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe("dark");

    act(() => {
      result.current.toggleTheme();
    });

    expect(result.current.theme).toBe("light");
  });

  it('saves theme to localStorage key "claude-garden-theme"', () => {
    const { result } = renderHook(() => useTheme());

    act(() => {
      result.current.toggleTheme();
    });

    expect(localStorageMock.setItem).toHaveBeenCalledWith(
      "claude-garden-theme",
      "dark",
    );
  });

  it("restores stored preference on init", () => {
    localStorageMock.getItem.mockReturnValueOnce("dark");

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("defaults to system preference when no stored value", () => {
    systemPrefersDark = true;

    const { result } = renderHook(() => useTheme());

    expect(result.current.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  it("listens for system preference changes when no explicit choice", () => {
    const { result } = renderHook(() => useTheme());

    // Simulate system switching to dark
    expect(matchMediaListener).not.toBeNull();
    act(() => {
      matchMediaListener!({ matches: true });
    });

    expect(result.current.theme).toBe("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
  });

  // @spec THEME-PICK-004
  it("keeps the user's choice when the system preference changes", () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current.toggleTheme());
    act(() => result.current.toggleTheme());
    expect(result.current.theme).toBe("light");

    act(() => matchMediaListener!({ matches: true }));

    expect(result.current.theme).toBe("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});
