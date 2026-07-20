import { API_BASE_URL } from "@/lib/config";
import { getBackendErrorMessage } from "@/features/auth/utils/get-backend-error-message";
import { TaskItem, UpdateTaskRequest } from "@/features/tasks/types";

function normalizeTask(data: unknown): TaskItem {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid task response from server.");
  }

  const task = data as Record<string, unknown>;

  return {
    id: Number(task.id),
    userId: Number(task.user_id),
    title: String(task.title ?? ""),
    description: String(task.description ?? ""),
    status: String(task.status ?? "pending"),
    createdAt: String(task.created_at ?? ""),
    updatedAt: String(task.updated_at ?? ""),
  };
}

export async function updateTask(
  token: string,
  taskId: number,
  payload: UpdateTaskRequest,
): Promise<TaskItem> {
  const response = await fetch(`${API_BASE_URL}/tasks/${taskId}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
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

  return normalizeTask(data);
}
