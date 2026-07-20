"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { createTask } from "@/features/tasks/api/create-task";
import { deleteTask } from "@/features/tasks/api/delete-task";
import { getTasks } from "@/features/tasks/api/get-tasks";
import { updateTask } from "@/features/tasks/api/update-task";
import TaskCreateModal from "@/features/tasks/components/task-create-modal";
import TaskEditModal from "@/features/tasks/components/task-edit-modal";
import { CreateTaskRequest, TaskItem, UpdateTaskRequest } from "@/features/tasks/types";

type TasksStatus = "idle" | "loading" | "ready" | "error";

function formatStatusLabel(status: string): string {
  return status.replaceAll("_", " ");
}

export default function TaskDashboard() {
  const router = useRouter();
  const { isAuthenticated, isReady, clearAuthToken } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [tasksStatus, setTasksStatus] = useState<TasksStatus>("idle");
  const [tasksError, setTasksError] = useState("");
  const [activeTask, setActiveTask] = useState<TaskItem | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createModalKey, setCreateModalKey] = useState(0);
  const [createModalError, setCreateModalError] = useState("");
  const [isCreatingTask, setIsCreatingTask] = useState(false);
  const [modalError, setModalError] = useState("");
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);

  const loadTasks = useCallback(async () => {
    if (!isAuthenticated) {
      setTasks([]);
      setTasksStatus("idle");
      setTasksError("");
      return;
    }

    setTasksStatus("loading");
    setTasksError("");

    try {
      const nextTasks = await getTasks();
      setTasks(nextTasks);
      setTasksStatus("ready");
    } catch (error) {
      const fallback = "Unable to load tasks right now.";
      setTasks([]);
      setTasksStatus("error");
      setTasksError(error instanceof Error ? error.message : fallback);
    }
  }, [isAuthenticated]);

  const handleCreateTask = useCallback(async (payload: CreateTaskRequest) => {
    setIsCreatingTask(true);
    setCreateModalError("");

    try {
      const createdTask = await createTask(payload);
      setTasks((currentTasks) => [createdTask, ...currentTasks]);
      setTasksStatus("ready");
      setIsCreateModalOpen(false);
    } catch (error) {
      const fallback = "Unable to create task right now.";
      setCreateModalError(error instanceof Error ? error.message : fallback);
    } finally {
      setIsCreatingTask(false);
    }
  }, []);

  const handleUpdateTask = useCallback(
    async (payload: UpdateTaskRequest) => {
      if (!activeTask) {
        return;
      }

      setIsSavingTask(true);
      setModalError("");

      try {
        const updatedTask = await updateTask(activeTask.id, payload);
        setTasks((currentTasks) =>
          currentTasks.map((task) => (task.id === updatedTask.id ? updatedTask : task)),
        );
        setActiveTask(null);
      } catch (error) {
        const fallback = "Unable to update task right now.";
        setModalError(error instanceof Error ? error.message : fallback);
      } finally {
        setIsSavingTask(false);
      }
    },
    [activeTask],
  );

  const handleDeleteTask = useCallback(
    async (taskId: number) => {
      if (!isAuthenticated) {
        return;
      }

      setDeletingTaskId(taskId);
      setTasksError("");

      try {
        await deleteTask(taskId);
        setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
      } catch (error) {
        const fallback = "Unable to delete task right now.";
        setTasksError(error instanceof Error ? error.message : fallback);
      } finally {
        setDeletingTaskId(null);
      }
    },
    [isAuthenticated],
  );

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isReady, router]);

  useEffect(() => {
    if (!isReady || !isAuthenticated) {
      return;
    }

    queueMicrotask(() => {
      void loadTasks();
    });
  }, [isAuthenticated, isReady, loadTasks]);

  if (!isReady || tasksStatus === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
        <p className="text-sm font-medium text-slate-600">Loading your tasks...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,#e0f2fe_0%,#f8fafc_40%,#ecfeff_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-12 top-12 h-64 w-64 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute right-0 top-10 h-72 w-72 rounded-full bg-cyan-300/35 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl" />
      </div>

      <section className="relative mx-auto w-full max-w-5xl rounded-4xl border border-white/70 bg-white/85 p-6 shadow-2xl shadow-cyan-950/10 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700">
              Task Summary
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Task Tracker Dashboard</h1>
            <p className="mt-2 text-sm text-slate-600">
              View your task count and manage each task from one clean screen.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setCreateModalError("");
                setCreateModalKey((currentKey) => currentKey + 1);
                setIsCreateModalOpen(true);
              }}
              className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Create Task
            </button>
            <button
              type="button"
              onClick={() => {
                clearAuthToken();
                router.replace("/login");
              }}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Logout
            </button>
          </div>
        </div>

        <div className="mt-8 rounded-[28px] bg-[linear-gradient(135deg,#0f172a_0%,#164e63_100%)] p-6 text-white shadow-xl shadow-cyan-950/10">
          <p className="text-sm font-medium text-cyan-100/80">Total Tasks</p>
          <p className="mt-3 text-5xl font-bold leading-none">{tasks.length}</p>
        </div>

        {tasksStatus === "error" ? (
          <section className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-5">
            <h2 className="text-lg font-semibold text-rose-900">Could not load tasks</h2>
            <p className="mt-2 text-sm text-rose-700">{tasksError}</p>
          </section>
        ) : null}

        {tasksStatus === "ready" && tasks.length === 0 ? (
          <section className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-sm text-slate-600">
            No tasks found yet.
          </section>
        ) : null}

        {tasks.length > 0 ? (
          <section className="mt-6 grid gap-5">
            {tasks.map((task) => (
              <article
                key={task.id}
                className="group rounded-[28px] border border-slate-200/80 bg-white/95 p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-200 hover:shadow-xl hover:shadow-cyan-950/5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Task #{task.id}</p>
                    <h2 className="mt-2 text-xl font-semibold text-slate-900">{task.title}</h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
                      {formatStatusLabel(task.status)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setModalError("");
                        setActiveTask(task);
                      }}
                      className="rounded-xl border border-cyan-200 bg-cyan-50 px-3 py-2 text-sm font-semibold text-cyan-700 transition hover:bg-cyan-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={deletingTaskId === task.id}
                      onClick={() => void handleDeleteTask(task.id)}
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {deletingTaskId === task.id ? "Deleting..." : "Delete"}
                    </button>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4">
                  <p className="text-sm leading-7 text-slate-600">
                    {task.description || "No description provided."}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 text-sm">
                  <p className="text-slate-500">
                    <span className="font-medium text-slate-700">Status:</span>{" "}
                    {formatStatusLabel(task.status)}
                  </p>
                  <p className="text-slate-400 transition group-hover:text-slate-500">
                    Task #{task.id}
                  </p>
                </div>
              </article>
            ))}
          </section>
        ) : null}

        <TaskCreateModal
          key={`create-${createModalKey}`}
          isOpen={isCreateModalOpen}
          isSaving={isCreatingTask}
          error={createModalError}
          onClose={() => {
            if (isCreatingTask) {
              return;
            }

            setCreateModalError("");
            setIsCreateModalOpen(false);
          }}
          onSave={handleCreateTask}
        />

        <TaskEditModal
          key={activeTask ? `edit-${activeTask.id}` : "edit-closed"}
          isOpen={Boolean(activeTask)}
          task={activeTask}
          isSaving={isSavingTask}
          error={modalError}
          onClose={() => {
            if (isSavingTask) {
              return;
            }

            setModalError("");
            setActiveTask(null);
          }}
          onSave={handleUpdateTask}
        />
      </section>
    </main>
  );
}
