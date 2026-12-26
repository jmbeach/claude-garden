// @spec CONN-REQ-003
export async function navigateToSession(
  baseUrl: string,
  token: string,
  sessionId: string,
): Promise<{ ok: boolean }> {
  try {
    const response = await fetch(`${baseUrl}/navigate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ session_id: sessionId }),
    });

    return { ok: response.ok };
  } catch {
    return { ok: false };
  }
}
