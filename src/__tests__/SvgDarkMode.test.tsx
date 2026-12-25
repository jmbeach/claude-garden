import { render } from "@testing-library/react";
import App from "../App";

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
// cg-k61p: SVG flower dark mode adaptation
// =============================================================================
describe("cg-k61p: SVG flower dark mode", () => {
  it("SVG flower elements exist in App (login view)", () => {
    // No token stored → login view with decorative flowers
    const { container } = render(<App />);

    const svgs = container.querySelectorAll("svg");
    expect(svgs.length).toBeGreaterThan(0);

    // Verify flower petals exist with known fill colors
    const pinkPetals = container.querySelectorAll('ellipse[fill="#ec4899"]');
    expect(pinkPetals.length).toBeGreaterThan(0);

    const yellowPetals = container.querySelectorAll('ellipse[fill="#facc15"]');
    expect(yellowPetals.length).toBeGreaterThan(0);
  });

  // @spec THEME-BACKDROP-001
  it("uses lighter flower colors in dark mode", () => {
    localStorageMock.setItem("claude-garden-theme", "dark");
    const { container } = render(<App />);
    const petals = (fill: string) =>
      container.querySelectorAll(`ellipse[fill="${fill}"]`).length;

    expect(petals("#f472b6")).toBeGreaterThan(0);
    expect(petals("#fde047")).toBeGreaterThan(0);
    expect(petals("#ec4899")).toBe(0);
  });
});
