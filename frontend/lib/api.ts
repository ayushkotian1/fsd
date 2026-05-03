/**
 * Parse a fetch Response into a human-readable error string.
 * Handles JSON `{ detail: "..." }` bodies and plain-text responses.
 */
export async function parseError(res: Response, fallback = "Request failed"): Promise<string> {
  const ct = res.headers.get("content-type") ?? "";
  if (ct.includes("application/json")) {
    try {
      const body = await res.json();
      return body?.detail ?? body?.message ?? fallback;
    } catch {
      return fallback;
    }
  }
  const text = await res.text().catch(() => "");
  return text.trim() || `Server error (${res.status})`;
}
