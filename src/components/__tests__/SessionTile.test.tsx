import { render, screen, fireEvent } from "@testing-library/react";
import SessionTile from "../SessionTile";
import type { Session } from "../../types";

const makeSession = (overrides: Partial<Session> = {}): Session => ({
  session_id: "abc-123-def-456",
  transcript_path: "/tmp/transcript.json",
  cwd: "/home/user/project",
  permission_mode: "default",
  tmux_pane: null,
  terminal_app: null,
  current_state: "active",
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

  it("renders the permission mode", () => {
    render(<SessionTile session={makeSession({ permission_mode: "plan" })} />);
    expect(screen.getByText(/plan/)).toBeInTheDocument();
  });

  it("displays a green indicator for active state", () => {
    render(<SessionTile session={makeSession({ current_state: "active" })} />);
    const indicator = screen.getByTestId("state-indicator");
    expect(indicator).toHaveClass("green");
  });

  it("displays a gray indicator for idle state", () => {
    render(<SessionTile session={makeSession({ current_state: "idle" })} />);
    const indicator = screen.getByTestId("state-indicator");
    expect(indicator).toHaveClass("gray");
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
    expect(preview).toHaveTextContent(">");
    expect(preview).toHaveTextContent("Some response");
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
    const onNavigate = vi.fn();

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
