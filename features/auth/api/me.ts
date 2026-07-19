import { API_BASE_URL } from "@/lib/config";
import { UserProfile } from "@/features/auth/types";
import { getBackendErrorMessage } from "@/features/auth/utils/get-backend-error-message";

const AUTH_ME_ENDPOINT = `${API_BASE_URL}/auth/me`;

type HttpError = Error & { status: number };

function createHttpError(message: string, status: number): HttpError {
  const error = new Error(message) as HttpError;
  error.status = status;
  return error;
}

export async function fetchCurrentUser(token: string): Promise<UserProfile> {
  const response = await fetch(AUTH_ME_ENDPOINT, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const raw = await response.text();
  let data: unknown = null;

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  if (!response.ok) {
    throw createHttpError(
      getBackendErrorMessage(data, response.status),
      response.status,
    );
  }

  if (!data || typeof data !== "object") {
    throw createHttpError("Invalid profile response from server.", response.status);
  }

  const parsed = data as Record<string, unknown>;
  const id = parsed.id;
  const name = parsed.name;
  const email = parsed.email;

  if (typeof id !== "number" || typeof name !== "string" || typeof email !== "string") {
    throw createHttpError("Profile data is missing required fields.", response.status);
  }

  return { id, name, email };
}
