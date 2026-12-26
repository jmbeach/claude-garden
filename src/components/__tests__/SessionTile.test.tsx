import { act, render, screen, fireEvent } from "@testing-library/react";
import SessionTile from "../SessionTile";
import { ThemeProvider, type Theme } from "../../hooks/useTheme";
import type { Session } from "../../types";

const makeSession = (overrides: Partial<Session> = {}): Session => ({
  session_id: "abc-123-def-456",
  transcript_path: "/tmp/transcript.json",
  cwd: "/home/user/project",
  permission_mode: "default",
  tmux_pane: null,
  terminal_app: null,
  current_state: "active",
  last_updated: Date.now(),
  ...overrides,
});

describe("SessionTile", () => {
  it("renders the session ID", () => {
    render(<SessionTile session={makeSession()} />);
    expect(screen.getByText(/abc-123/)).toBeInTheDocument();
  });

  it("renders the working directory", () => {
    render(<SessionTile session={makeSession({ cwd: "/Users/dev/my-app" })} />);
    expect(screen.getByText(/\/Users\/dev\/my-app/)).toBeInTheDocument();
  });

  it("renders a friendly label for known permission modes", () => {
    render(
      <SessionTile session={makeSession({ permission_mode: "acceptEdits" })} />,
    );
    expect(screen.getByTestId("permission-mode")).toHaveTextContent(
      "Auto-edit",
    );
  });

  it("falls back to the raw value for unknown permission modes", () => {
    render(
      <SessionTile session={makeSession({ permission_mode: "futureMode" })} />,
    );
    expect(screen.getByTestId("permission-mode")).toHaveTextContent(
      "futureMode",
    );
  });

  it("displays a blue indicator for active state", () => {
    render(<SessionTile session={makeSession({ current_state: "active" })} />);
    const indicator = screen.getByTestId("state-indicator");
    expect(indicator).toHaveClass("blue");
  });

  it("displays a green indicator for idle state", () => {
    render(<SessionTile session={makeSession({ current_state: "idle" })} />);
    const indicator = screen.getByTestId("state-indicator");
    expect(indicator).toHaveClass("green");
  });

  it("displays an amber indicator for waiting_for_user state", () => {
    render(
      <SessionTile
        session={makeSession({ current_state: "waiting_for_user" })}
      />,
    );
    const indicator = screen.getByTestId("state-indicator");
    expect(indicator).toHaveClass("amber");
  });

  it("displays an orange indicator for waiting_for_permission state", () => {
    render(
      <SessionTile
        session={makeSession({ current_state: "waiting_for_permission" })}
      />,
    );
    const indicator = screen.getByTestId("state-indicator");
    expect(indicator).toHaveClass("orange");
  });

  it("truncates long session IDs", () => {
    render(
      <SessionTile
        session={makeSession({
          session_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
        })}
      />,
    );
    const text = screen.getByTestId("session-id").textContent;
    expect(text!.length).toBeLessThan(
      "a1b2c3d4-e5f6-7890-abcd-ef1234567890".length,
    );
  });

  // cg-xvbm: SessionTile renders transcript preview when last_lines has assistant entry
  it("renders transcript preview when session has last_lines with assistant entry", () => {
    render(
      <SessionTile
        session={makeSession({
          last_lines: [
            {
              type: "assistant",
              message: { content: [{ text: "Some response", type: "text" }] },
            },
          ],
        })}
      />,
    );

    const preview = screen.getByTestId("transcript-preview");
    expect(preview).toBeInTheDocument();
    expect(preview).toHaveTextContent("Agent: Some response");
  });

  // cg-a7o6: SessionTile hides transcript preview when no last_lines
  it("does not render preview section when session has no last_lines", () => {
    render(<SessionTile session={makeSession()} />);

    expect(screen.queryByTestId("transcript-preview")).not.toBeInTheDocument();
  });

  // cg-i7d0: Navigate button renders on tile with tmux_pane
  it("renders a navigate button when session has tmux_pane", () => {
    render(
      <SessionTile
        session={makeSession({ tmux_pane: "%5" })}
        onNavigate={vi.fn()}
        baseUrl="http://localhost:3000"
        token="test-token"
      />,
    );

    expect(screen.getByTestId("navigate-button")).toBeInTheDocument();
  });

  // cg-5kjr: Navigate button hidden when no tmux_pane
  it("does not render navigate button when tmux_pane is null", () => {
    render(
      <SessionTile
        session={makeSession({ tmux_pane: null })}
        onNavigate={vi.fn()}
        baseUrl="http://localhost:3000"
        token="test-token"
      />,
    );

    expect(screen.queryByTestId("navigate-button")).not.toBeInTheDocument();
  });

  // cg-xc3p: Clicking navigate button calls navigateToSession
  it("calls onNavigate with session_id when navigate button is clicked", () => {
    const onNavigate = vi.fn().mockResolvedValue({ ok: true });

    render(
      <SessionTile
        session={makeSession({ tmux_pane: "%5", session_id: "sess-nav-test" })}
        onNavigate={onNavigate}
        baseUrl="http://localhost:3000"
        token="test-token"
      />,
    );

    fireEvent.click(screen.getByTestId("navigate-button"));

    expect(onNavigate).toHaveBeenCalledWith("sess-nav-test");
  });
});

vi.mock("../../utils/formatRelativeTime", () => ({
  formatRelativeTime: () => "5 minutes ago",
}));

// Helper: parse "rgb(r, g, b)" and convert to approximate HSL hue
function rgbToHue(rgbStr: string): number {
  const m = rgbStr.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
  if (!m) return -1;
  const r = Number(m[1]) / 255;
  const g = Number(m[2]) / 255;
  const b = Number(m[3]) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return 0;
  let h = 0;
  if (max === r) h = ((g - b) / d) % 6;
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  h = Math.round(h * 60);
  if (h < 0) h += 360;
  return h;
}

function rgbToSaturation(rgbStr: string): number {
  const m = rgbStr.match(/rgb\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*\)/);
  if (!m) return -1;
  const r = Number(m[1]) / 255;
  const g = Number(m[2]) / 255;
  const b = Number(m[3]) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return 0;
  const d = max - min;
  return Math.round((d / (1 - Math.abs(2 * l - 1))) * 100);
}

describe("SessionTile – card background/border inline styles (cg-zove, cg-9nuv, cg-wsmm, cg-igh5, cg-vqzb)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // cg-zove: Active session card has blue background/border inline styles
  it("active session card has blue hue (210-220) for background", () => {
    const { container } = render(
      <SessionTile session={makeSession({ current_state: "active" })} />,
    );
    const card = container.firstChild as HTMLElement;
    const hue = rgbToHue(card.style.backgroundColor);
    expect(hue).toBeGreaterThanOrEqual(210);
    expect(hue).toBeLessThanOrEqual(220);
  });

  it("active session card has blue hue (210-220) for border", () => {
    const { container } = render(
      <SessionTile session={makeSession({ current_state: "active" })} />,
    );
    const card = container.firstChild as HTMLElement;
    const hue = rgbToHue(card.style.borderColor);
    expect(hue).toBeGreaterThanOrEqual(210);
    expect(hue).toBeLessThanOrEqual(220);
  });

  // cg-9nuv: waiting session cards have orange background/border
  it("waiting_for_user session card has orange hue (25-35) for background", () => {
    const { container } = render(
      <SessionTile
        session={makeSession({ current_state: "waiting_for_user" })}
      />,
    );
    const card = container.firstChild as HTMLElement;
    const hue = rgbToHue(card.style.backgroundColor);
    expect(hue).toBeGreaterThanOrEqual(25);
    expect(hue).toBeLessThanOrEqual(35);
  });

  it("waiting_for_permission session card has orange hue (25-35) for background", () => {
    const { container } = render(
      <SessionTile
        session={makeSession({ current_state: "waiting_for_permission" })}
      />,
    );
    const card = container.firstChild as HTMLElement;
    const hue = rgbToHue(card.style.backgroundColor);
    expect(hue).toBeGreaterThanOrEqual(25);
    expect(hue).toBeLessThanOrEqual(35);
  });

  it("waiting_for_user session card has orange hue (25-35) for border", () => {
    const { container } = render(
      <SessionTile
        session={makeSession({ current_state: "waiting_for_user" })}
      />,
    );
    const card = container.firstChild as HTMLElement;
    const hue = rgbToHue(card.style.borderColor);
    expect(hue).toBeGreaterThanOrEqual(25);
    expect(hue).toBeLessThanOrEqual(35);
  });

  // cg-wsmm: Freshly idle card has vibrant green background/border
  it("freshly idle card has green hue (120-140) for background", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    const { container } = render(
      <SessionTile
        session={makeSession({ current_state: "idle", last_updated: now })}
      />,
    );
    const card = container.firstChild as HTMLElement;
    const hue = rgbToHue(card.style.backgroundColor);
    expect(hue).toBeGreaterThanOrEqual(120);
    expect(hue).toBeLessThanOrEqual(140);
  });

  it("freshly idle card has green hue (120-140) for border", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    const { container } = render(
      <SessionTile
        session={makeSession({ current_state: "idle", last_updated: now })}
      />,
    );
    const card = container.firstChild as HTMLElement;
    const hue = rgbToHue(card.style.borderColor);
    expect(hue).toBeGreaterThanOrEqual(120);
    expect(hue).toBeLessThanOrEqual(140);
  });

  // cg-igh5: Idle card at 10 minutes has reduced saturation
  it("idle card at 10 minutes has reduced saturation compared to freshly idle", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    const tenMinutesAgo = now - 10 * 60 * 1000;

    const { container: freshContainer } = render(
      <SessionTile
        session={makeSession({ current_state: "idle", last_updated: now })}
      />,
    );
    const freshSat = rgbToSaturation(
      (freshContainer.firstChild as HTMLElement).style.backgroundColor,
    );

    const { container: fadedContainer } = render(
      <SessionTile
        session={makeSession({
          current_state: "idle",
          last_updated: tenMinutesAgo,
        })}
      />,
    );
    const fadedSat = rgbToSaturation(
      (fadedContainer.firstChild as HTMLElement).style.backgroundColor,
    );

    expect(fadedSat).toBeLessThan(freshSat);
  });

  // cg-vqzb: Idle card at 20+ minutes shows default color (no green tint)
  it("idle card at 20+ minutes has very low saturation (default color)", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    const twentyOneMinutesAgo = now - 21 * 60 * 1000;

    const { container } = render(
      <SessionTile
        session={makeSession({
          current_state: "idle",
          last_updated: twentyOneMinutesAgo,
        })}
      />,
    );
    const card = container.firstChild as HTMLElement;
    const sat = rgbToSaturation(card.style.backgroundColor);
    expect(sat).toBeLessThanOrEqual(10);
  });
});

describe("SessionTile – state dot colors (cg-2fid)", () => {
  // cg-2fid: State dot is blue for active, green for idle
  it("state-indicator is blue for active session", () => {
    render(<SessionTile session={makeSession({ current_state: "active" })} />);
    const indicator = screen.getByTestId("state-indicator");
    // The new design uses blue for active (not green)
    expect(indicator).toHaveClass("blue");
  });

  it("state-indicator is green for idle session", () => {
    render(<SessionTile session={makeSession({ current_state: "idle" })} />);
    const indicator = screen.getByTestId("state-indicator");
    // The new design uses green for idle (not gray)
    expect(indicator).toHaveClass("green");
  });
});

describe("SessionTile – timestamp display (cg-82oa)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  // cg-82oa: Timestamp displays at bottom of card using formatRelativeTime
  it("displays relative timestamp at the bottom of the card", () => {
    const now = Date.now();
    vi.setSystemTime(now);
    const fiveMinutesAgo = now - 5 * 60 * 1000;

    render(
      <SessionTile
        session={makeSession({
          current_state: "idle",
          last_updated: fiveMinutesAgo,
        })}
      />,
    );

    // The mock returns "5 minutes ago" for any timestamp
    expect(screen.getByText("5 minutes ago")).toBeInTheDocument();
  });

  it("timestamp element is present in the document when last_updated is provided", () => {
    const now = Date.now();
    vi.setSystemTime(now);

    render(
      <SessionTile
        session={makeSession({
          current_state: "active",
          last_updated: now,
        })}
      />,
    );

    const timestamp = screen.getByTestId("session-timestamp");
    expect(timestamp).toBeInTheDocument();
    expect(timestamp).toHaveTextContent("5 minutes ago");
  });
});

describe("SessionTile with missing or unrecognized values", () => {
  const card = (container: HTMLElement) => container.firstChild as HTMLElement;

  // @spec CARD-ID-003
  it("shows the rest of the card when there is no folder", () => {
    render(<SessionTile session={makeSession({ cwd: null })} />);
    expect(screen.getByText("Unknown folder")).toBeInTheDocument();
    expect(screen.getByTestId("session-id")).toBeInTheDocument();
  });

  // @spec CARD-STATE-001
  it.each([
    ["active", "Active"],
    ["idle", "Idle"],
    ["waiting_for_user", "Waiting for user"],
    ["waiting_for_permission", "Waiting for permission"],
  ])("labels the %s state", (current_state, label) => {
    render(<SessionTile session={makeSession({ current_state })} />);
    expect(screen.getByText(label)).toBeInTheDocument();
  });

  // @spec CARD-STATE-006, CARD-STATE-007
  it.each([
    ["compacting", "compacting"],
    [null, "Unknown"],
  ])("shows a neutral card for the state %s", (current_state, label) => {
    const { container } = render(
      <SessionTile session={makeSession({ current_state })} />,
    );
    expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByTestId("state-indicator")).toHaveClass("gray");
    expect(
      rgbToSaturation(card(container).style.backgroundColor),
    ).toBeLessThanOrEqual(10);
  });

  // @spec CARD-MODE-003
  it("shows no badge when there is no permission mode", () => {
    render(<SessionTile session={makeSession({ permission_mode: null })} />);
    expect(screen.queryByTestId("permission-mode")).not.toBeInTheDocument();
  });

  // @spec CARD-AGE-004, CARD-FADE-002
  it("shows no age and no green when an idle session has no time", () => {
    const { container } = render(
      <SessionTile
        session={makeSession({
          current_state: "idle",
          last_updated: undefined,
        })}
      />,
    );
    expect(screen.queryByTestId("session-timestamp")).not.toBeInTheDocument();
    expect(
      rgbToSaturation(card(container).style.backgroundColor),
    ).toBeLessThanOrEqual(10);
  });
});

describe("SessionTile preview display", () => {
  const renderPreview = (type: string, content: string) => {
    render(
      <SessionTile
        session={makeSession({ last_lines: [{ type, message: { content } }] })}
      />,
    );
    return screen.getByTestId("transcript-preview");
  };

  // @spec TRANSCRIPT-SHOW-001
  it("labels who spoke", () => {
    expect(renderPreview("user", "Fix it")).toHaveTextContent("You: Fix it");
  });

  // @spec TRANSCRIPT-SHOW-002, TRANSCRIPT-SHOW-003
  it("keeps line breaks and scrolls long text", () => {
    const preview = renderPreview("assistant", "one\ntwo");
    expect(preview.textContent).toBe("Agent: one\ntwo");
    expect(preview).toHaveClass("whitespace-pre-wrap", "overflow-y-auto");
  });
});

describe("SessionTile folder", () => {
  // @spec CARD-ID-002
  it("shows the last three parts of the path, and all of it on hover", () => {
    const cwd = "/Users/dev/code/garden/violet/app";
    render(<SessionTile session={makeSession({ cwd })} />);
    const folder = screen.getByText("garden/violet/app");
    expect(folder).toHaveAttribute("title", cwd);
  });
});

describe("SessionTile state colors in each theme", () => {
  const now = Date.now();
  const colors = (current_state: string | null, theme: Theme) => {
    const { container, unmount } = render(
      <ThemeProvider value={theme}>
        <SessionTile
          session={makeSession({ current_state, last_updated: now })}
        />
      </ThemeProvider>,
    );
    const { backgroundColor, borderColor } = (
      container.firstChild as HTMLElement
    ).style;
    unmount();
    return { background: backgroundColor, border: borderColor };
  };
  const channels = (rgb: string) => rgb.match(/\d+/g)!.slice(0, 3).map(Number);
  /** How far a color is from gray, from 0 to 255. */
  const strength = (rgb: string) =>
    Math.max(...channels(rgb)) - Math.min(...channels(rgb));
  const brightness = (rgb: string) =>
    channels(rgb).reduce((sum, channel) => sum + channel, 0);

  const waiting = ["waiting_for_user", "waiting_for_permission"];
  const others = ["active", "idle", "compacting", null];

  // @spec CARD-STATE-005
  it.each(["light", "dark"] as const)(
    "colors waiting more strongly than any other state in the %s theme",
    (theme) => {
      for (const w of waiting) {
        for (const other of others) {
          for (const part of ["background", "border"] as const) {
            // Half as strong again, so the difference is easy to see.
            expect(strength(colors(w, theme)[part])).toBeGreaterThan(
              1.5 * strength(colors(other, theme)[part]),
            );
          }
        }
      }
    },
  );

  // @spec CARD-STATE-008
  it.each([...waiting, ...others])(
    "uses a dark version of the %s color in the dark theme",
    (state) => {
      const light = colors(state, "light");
      const dark = colors(state, "dark");
      expect(brightness(dark.background)).toBeLessThan(
        brightness(light.background) / 2,
      );
      expect(brightness(dark.border)).toBeLessThan(brightness(light.border));
    },
  );
});

describe("SessionTile navigate result", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const button = () => screen.getByTestId("navigate-button");
  const click = () => act(async () => void fireEvent.click(button()));
  const renderWith = (ok: boolean) => {
    const onNavigate = vi.fn().mockResolvedValue({ ok });
    render(
      <SessionTile
        session={makeSession({ tmux_pane: "%5" })}
        onNavigate={onNavigate}
      />,
    );
    return onNavigate;
  };

  // @spec CARD-NAV-004
  it("says so on the button for a few seconds, then allows another try", async () => {
    const onNavigate = renderWith(false);
    await click();
    expect(button()).toHaveTextContent("Couldn't navigate");
    expect(button()).toBeDisabled();

    act(() => void vi.advanceTimersByTime(2000));
    expect(button()).toHaveTextContent("Couldn't navigate");

    act(() => void vi.advanceTimersByTime(3000));
    expect(button()).toHaveTextContent(/^Navigate$/);
    await click();
    expect(onNavigate).toHaveBeenCalledTimes(2);
    expect(button()).toHaveTextContent("Couldn't navigate");
  });

  // @spec CARD-NAV-004
  it("reports nothing when the request succeeds", async () => {
    renderWith(true);
    await click();
    expect(button()).toHaveTextContent(/^Navigate$/);
    expect(button()).toBeEnabled();
  });
});
