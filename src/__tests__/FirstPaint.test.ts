import { renderHook } from "@testing-library/react";
import html from "../../index.html?raw";
import { useTheme } from "../hooks/useTheme";

const page = new DOMParser().parseFromString(html, "text/html");
const root = document.documentElement;

afterEach(() => {
  vi.unstubAllGlobals();
  root.classList.remove("dark");
});

describe("first paint", () => {
  // @spec THEME-PAGE-002
  it.each([
    { stored: "dark", system: "light", expected: "dark" },
    { stored: "light", system: "dark", expected: "light" },
    { stored: null, system: "dark", expected: "dark" },
    { stored: null, system: "light", expected: "light" },
    { stored: "nonsense", system: "dark", expected: "dark" },
  ])(
    "uses $expected when $stored is saved and the system is $system",
    ({ stored, system, expected }) => {
      vi.stubGlobal("localStorage", {
        getItem: (key: string) =>
          key === "claude-garden-theme" ? stored : null,
      });
      vi.stubGlobal("matchMedia", (query: string) => ({
        matches: query === `(prefers-color-scheme: ${system})`,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      }));

      const script = page.head.querySelector("script:not([type]):not([src])");
      new Function(script?.textContent ?? "")();
      expect(root.classList.contains("dark")).toBe(expected === "dark");

      // The app must agree, or the page would change theme as it starts.
      const { result } = renderHook(() => useTheme());
      expect(result.current.theme).toBe(expected);
    },
  );

  // @spec THEME-PAGE-002
  it("loads the page's styles without waiting for the app", () => {
    expect(
      page.head.querySelector('link[rel="stylesheet"][href="/src/index.css"]'),
    ).not.toBeNull();
  });
});
