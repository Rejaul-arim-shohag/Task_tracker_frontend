import { API_BASE_URL } from "@/lib/config";
import { LoginRequest, LoginResponse } from "@/features/auth/types";
import { getBackendErrorMessage } from "@/features/auth/utils/get-backend-error-message";

const LOGIN_ENDPOINT = `${API_BASE_URL}/auth/login`;

function extractToken(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") {
    return null;
  }

  const data = payload as Record<string, unknown>;

  const directToken = data.token;
  if (typeof directToken === "string" && directToken.trim().length > 0) {
    return directToken;
  }

  const accessToken = data.access_token;
  if (typeof accessToken === "string" && accessToken.trim().length > 0) {
    return accessToken;
  }

  const nestedData = data.data;
  if (nestedData && typeof nestedData === "object") {
    const nestedToken = (nestedData as Record<string, unknown>).token;
    if (typeof nestedToken === "string" && nestedToken.trim().length > 0) {
      return nestedToken;
    }

    const nestedAccessToken = (nestedData as Record<string, unknown>).access_token;
    if (
      typeof nestedAccessToken === "string" &&
      nestedAccessToken.trim().length > 0
    ) {
      return nestedAccessToken;
    }
  }

  return null;
}

export async function loginUser(payload: LoginRequest): Promise<LoginResponse> {
  const response = await fetch(LOGIN_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const raw = await response.text();
  let data: unknown = null;

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  if (!response.ok) {
    throw new Error(getBackendErrorMessage(data, response.status));
  }

  const token = extractToken(data);
  if (!token) {
    throw new Error("Login succeeded but token was not returned by API.");
  }

  return { token, raw: data };
}
