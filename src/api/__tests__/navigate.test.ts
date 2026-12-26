import { navigateToSession } from "../navigate";

const BASE_URL = "http://localhost:3000";
const TOKEN = "test-token-abc";
const SESSION_ID = "sess-123-abc";

describe("navigateToSession", () => {
  beforeEach(() => {
    globalThis.fetch = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // cg-q9dp: navigateToSession sends correct POST request
  it("sends POST /navigate with session_id body and Bearer token header", async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    await navigateToSession(BASE_URL, TOKEN, SESSION_ID);

    expect(globalThis.fetch).toHaveBeenCalledWith(
      `${BASE_URL}/navigate`,
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          "Content-Type": "application/json",
          Authorization: `Bearer ${TOKEN}`,
        }),
        body: JSON.stringify({ session_id: SESSION_ID }),
      }),
    );
  });

  // cg-ehmt: navigateToSession handles error responses
  it("returns an error result for a 404 response", async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "not found" }), { status: 404 }),
    );

    const result = await navigateToSession(BASE_URL, TOKEN, SESSION_ID);

    expect(result.ok).toBe(false);
  });

  it("returns an error result for a 422 response", async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockResolvedValueOnce(
      new Response(JSON.stringify({ error: "no tmux pane" }), { status: 422 }),
    );

    const result = await navigateToSession(BASE_URL, TOKEN, SESSION_ID);

    expect(result.ok).toBe(false);
  });

  // @spec CONN-REQ-003
  it("reports a failure when botsignal does not answer", async () => {
    (globalThis.fetch as ReturnType<typeof vi.fn>).mockRejectedValueOnce(
      new TypeError("Failed to fetch"),
    );

    expect(await navigateToSession(BASE_URL, TOKEN, SESSION_ID)).toEqual({
      ok: false,
    });
  });
});
