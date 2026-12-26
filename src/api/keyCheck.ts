/** Whether botsignal answers that the key is wrong. No answer counts as no. */
export async function isKeyRejected(
  baseUrl: string,
  token: string,
  signal: AbortSignal,
): Promise<boolean> {
  try {
    const response = await fetch(`${baseUrl}/status`, {
      headers: { Authorization: `Bearer ${token}` },
      signal,
    });
    return response.status === 401;
  } catch {
    return false;
  }
}
