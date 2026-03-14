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

  it("flower fill colors change when dark class is applied", () => {
    const { container } = render(<App />);

    // Get original pink petal count
    const pinkPetalsLight = container.querySelectorAll(
      'ellipse[fill="#ec4899"]',
    );
    const originalPinkCount = pinkPetalsLight.length;
    expect(originalPinkCount).toBeGreaterThan(0);

    // Apply dark mode
    document.documentElement.classList.add("dark");

    // In dark mode, the pink petals should use lighter fill (#f472b6) instead of #ec4899
    // and yellow petals should use #fde047 instead of #facc15
    const darkPinkPetals = container.querySelectorAll(
      'ellipse[fill="#f472b6"]',
    );
    expect(darkPinkPetals.length).toBeGreaterThan(0);

    const darkYellowPetals = container.querySelectorAll(
      'ellipse[fill="#fde047"]',
    );
    expect(darkYellowPetals.length).toBeGreaterThan(0);

    // Original dark colors should no longer be present
    const remainingDarkPink = container.querySelectorAll(
      'ellipse[fill="#ec4899"]',
    );
    expect(remainingDarkPink.length).toBe(0);
  });
});
