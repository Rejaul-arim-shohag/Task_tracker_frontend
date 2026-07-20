import { API_BASE_URL } from "@/lib/config";
import { authenticatedFetch } from "@/lib/authenticated-fetch";
import { getBackendErrorMessage } from "@/features/auth/utils/get-backend-error-message";

export async function deleteTask(taskId: number): Promise<void> {
  const response = await authenticatedFetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: "DELETE",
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
