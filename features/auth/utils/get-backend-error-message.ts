export function getBackendErrorMessage(payload: unknown, status: number): string {
  const fallback = `Signup failed with status ${status}.`;

  if (typeof payload === "string") {
    const message = payload.trim();
    return message.length > 0 ? message : fallback;
  }

  if (!payload || typeof payload !== "object") {
    return fallback;
  }

  const data = payload as Record<string, unknown>;
  const directKeys = ["message", "detail", "error"];

  for (const key of directKeys) {
    const value = data[key];
    if (typeof value === "string" && value.trim().length > 0) {
      return value;
    }
  }

  const detail = data.detail;
  if (Array.isArray(detail)) {
    const first = detail[0];
    if (first && typeof first === "object") {
      const msg = (first as { msg?: unknown }).msg;
      if (typeof msg === "string" && msg.trim().length > 0) {
        return msg;
      }
    }
  }

  return fallback;
}
