/// <reference types="node" />
import { readFileSync } from "node:fs";
import { render } from "@testing-library/react";
import App from "../App";

// Read from disk because Vitest replaces imported CSS with an empty string.
const css = readFileSync("src/index.css", "utf8").replace(/\/\*.*?\*\//gs, "");

beforeEach(() => {
  vi.stubGlobal("localStorage", { getItem: () => null, setItem: vi.fn() });
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** The declarations of the rule in index.css with exactly this selector. */
function rule(selector: string): string {
  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const found = blocks.find(
    ([, name]) => name.split(";").pop()!.trim() === selector,
  );
  return found?.[2] ?? "";
}

describe("floral pattern", () => {
  // @spec THEME-BACKDROP-002
  it("has a light version and a recolored dark one", () => {
    expect(rule("body")).toContain('url("/floral-pattern.svg")');
    expect(rule(".dark body")).toMatch(/background-image:\s*none/);
    expect(rule(".dark body::before")).toContain('url("/floral-pattern.svg")');
    expect(rule(".dark body::before")).toMatch(/filter:/);
  });

  // The light version is the body's own background, which is always behind.
  // @spec THEME-BACKDROP-003
  it("stays behind the page and lets clicks through in dark mode", () => {
    expect(rule(".dark body::before")).toMatch(/z-index:\s*-1;/);
    expect(rule(".dark body::before")).toMatch(/pointer-events:\s*none/);
  });
});

describe("flowers around the API key form", () => {
  // @spec THEME-BACKDROP-003
  it("are drawn before the form's card, unraised, and let clicks through", () => {
    const { container } = render(<App />);
    const flowers = [...container.querySelectorAll("svg")];
    const card = container.querySelector("form")!.parentElement!;

    expect(flowers).toHaveLength(2);
    expect(card).toHaveClass("relative");
    for (const flower of flowers) {
      expect(flower).toHaveClass("pointer-events-none");
      expect(flower.getAttribute("class")).not.toMatch(/(^|\s)z-/);
      expect(
        flower.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
    }
  });
});
