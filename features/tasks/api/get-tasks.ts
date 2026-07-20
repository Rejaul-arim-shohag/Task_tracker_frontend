import { API_BASE_URL } from "@/lib/config";
import { TaskItem } from "@/features/tasks/types";

const TASKS_ENDPOINT = `${API_BASE_URL}/tasks`;

export async function getTasks(token: string): Promise<TaskItem[]> {
  const response = await fetch(TASKS_ENDPOINT, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to load tasks (${response.status}).`);
  }

  const data: unknown = await response.json();

  if (!Array.isArray(data)) {
    throw new Error("Invalid tasks response from server.");
  }

  return data.map((item) => {
    if (!item || typeof item !== "object") {
      throw new Error("Task payload is malformed.");
    }

    const task = item as Record<string, unknown>;

    return {
      id: Number(task.id),
      userId: Number(task.user_id),
      title: String(task.title ?? ""),
      description: String(task.description ?? ""),
      status: String(task.status ?? "pending"),
      createdAt: String(task.created_at ?? ""),
      updatedAt: String(task.updated_at ?? ""),
    };
  });
}
