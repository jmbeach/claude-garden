import { act, fireEvent, render, screen } from "@testing-library/react";
import App from "../App";

const KEY = "claude-garden-token";

let sockets: FakeSocket[];
let store: Record<string, string>;
class FakeSocket {
  onopen: (() => void) | null = null;
  onmessage: ((ev: { data: string }) => void) | null = null;
  onclose: (() => void) | null = null;
  close = vi.fn();
  constructor() {
    sockets.push(this);
  }
}

beforeEach(() => {
  sockets = [];
  store = { [KEY]: "key" };
  vi.stubGlobal("WebSocket", FakeSocket);
  vi.stubGlobal("localStorage", {
    getItem: (k: string) => store[k] ?? null,
    setItem: (k: string, v: string) => void (store[k] = v),
    removeItem: (k: string) => void delete store[k],
  });
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(null, { status: 401 })),
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

const failToOpen = () => act(async () => sockets.at(-1)?.onclose?.());

describe("API key", () => {
  // @spec CONN-STATUS-001
  it("shows connecting until the first connection opens", () => {
    render(<App />);
    expect(screen.getByTestId("connection-status")).toHaveTextContent(
      /^Connecting/,
    );
  });

  // @spec CONN-KEY-004
  it("forgets the key and shows the form on Disconnect", () => {
    render(<App />);
    act(() => sockets[0].onopen?.());

    fireEvent.click(screen.getByRole("button", { name: "Disconnect" }));

    expect(store).not.toHaveProperty(KEY);
    expect(screen.getByLabelText("Token")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  // @spec CONN-KEY-005
  it("forgets a rejected key and says so on the form", async () => {
    render(<App />);
    await failToOpen();

    expect(store).not.toHaveProperty(KEY);
    expect(screen.getByLabelText("Token")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent(/key was rejected/i);
  });

  // @spec CONN-KEY-002, CONN-KEY-004
  it("connects with the next key, and drops the message on Disconnect", async () => {
    render(<App />);
    await failToOpen();

    fireEvent.change(screen.getByLabelText("Token"), {
      target: { value: "better" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Connect" }));
    expect(store[KEY]).toBe("better");
    expect(sockets).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Disconnect" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
