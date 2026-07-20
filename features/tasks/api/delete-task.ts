import { API_BASE_URL } from "@/lib/config";
import { getBackendErrorMessage } from "@/features/auth/utils/get-backend-error-message";

export async function deleteTask(token: string, taskId: number): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: "DELETE",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (response.ok) {
    return;
  }

  const raw = await response.text();
  let data: unknown = null;

  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    data = raw;
  }

  throw new Error(getBackendErrorMessage(data, response.status));
}
