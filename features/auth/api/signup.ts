import { API_BASE_URL } from "@/lib/config";
import { SignupRequest } from "@/features/auth/types";
import { getBackendErrorMessage } from "@/features/auth/utils/get-backend-error-message";

const SIGNUP_ENDPOINT = `${API_BASE_URL}/auth/signup`;

export async function signupUser(payload: SignupRequest): Promise<void> {
  const response = await fetch(SIGNUP_ENDPOINT, {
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
}
