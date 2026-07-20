export type TaskStatus = "pending" | "in_progress" | "completed" | string;

export type TaskItem = {
  id: number;
  userId: number;
  title: string;
  description: string;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
};

export type UpdateTaskRequest = {
  title: string;
  description: string;
  status: TaskStatus;
};

export type CreateTaskRequest = {
  title: string;
  description: string;
};
