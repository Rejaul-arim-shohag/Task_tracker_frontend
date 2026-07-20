"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { deleteTask } from "@/features/tasks/api/delete-task";
import { getTasks } from "@/features/tasks/api/get-tasks";
import { updateTask } from "@/features/tasks/api/update-task";
import TaskEditModal from "@/features/tasks/components/task-edit-modal";
import { TaskItem, UpdateTaskRequest } from "@/features/tasks/types";

type TasksStatus = "idle" | "loading" | "ready" | "error";

function formatStatusLabel(status: string): string {
  return status.replaceAll("_", " ");
}

export default function TaskDashboard() {
  const router = useRouter();
  const { token, isAuthenticated, isReady, clearAuthToken } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [tasksStatus, setTasksStatus] = useState<TasksStatus>("idle");
  const [tasksError, setTasksError] = useState("");
  const [activeTask, setActiveTask] = useState<TaskItem | null>(null);
  const [modalError, setModalError] = useState("");
  const [isSavingTask, setIsSavingTask] = useState(false);
  const [deletingTaskId, setDeletingTaskId] = useState<number | null>(null);

  const loadTasks = useCallback(async () => {
    if (!token) {
      setTasks([]);
      setTasksStatus("idle");
      setTasksError("");
      return;
    }

    setTasksStatus("loading");
    setTasksError("");

    try {
      const nextTasks = await getTasks(token);
      setTasks(nextTasks);
      setTasksStatus("ready");
    } catch (error) {
      const fallback = "Unable to load tasks right now.";
      setTasks([]);
      setTasksStatus("error");
      setTasksError(error instanceof Error ? error.message : fallback);
    }
  }, [token]);

  const handleUpdateTask = useCallback(
    async (payload: UpdateTaskRequest) => {
      if (!token || !activeTask) {
        return;
      }

      setIsSavingTask(true);
      setModalError("");

      try {
        const updatedTask = await updateTask(token, activeTask.id, payload);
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
    [activeTask, token],
  );

  const handleDeleteTask = useCallback(
    async (taskId: number) => {
      if (!token) {
        return;
      }

      setDeletingTaskId(taskId);
      setTasksError("");

      try {
        await deleteTask(token, taskId);
        setTasks((currentTasks) => currentTasks.filter((task) => task.id !== taskId));
      } catch (error) {
        const fallback = "Unable to delete task right now.";
        setTasksError(error instanceof Error ? error.message : fallback);
      } finally {
        setDeletingTaskId(null);
      }
    },
    [token],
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
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#f8fafc_0%,#ecfeff_50%,#eff6ff_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-12 top-12 h-64 w-64 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute right-0 top-10 h-72 w-72 rounded-full bg-cyan-300/35 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-amber-300/25 blur-3xl" />
      </div>

      <section className="relative mx-auto w-full max-w-5xl rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-2xl shadow-slate-300/25 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-cyan-700">
              Workspace Overview
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Task Tracker Dashboard</h1>
            <p className="mt-2 text-sm text-slate-600">
              Manage, edit, and remove tasks from your authenticated workspace.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void loadTasks()}
              className="rounded-xl bg-cyan-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700"
            >
              Refresh Tasks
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

        <div className="mt-8 grid gap-4 md:grid-cols-[1.2fr,0.8fr]">
          <article className="rounded-[28px] border border-slate-200 bg-[linear-gradient(135deg,#082f49_0%,#164e63_100%)] p-5 text-white shadow-lg shadow-cyan-950/10">
            <p className="text-sm font-medium text-cyan-100/80">Tasks Overview</p>
            <p className="mt-2 text-4xl font-bold">{tasks.length}</p>
            <p className="mt-3 max-w-md text-sm leading-6 text-cyan-50/80">
              Every item below comes from your JWT-protected tasks endpoint and can be edited in place.
            </p>
          </article>
          <article className="rounded-[28px] border border-slate-200 bg-slate-50 p-5">
            <p className="text-sm font-medium text-slate-500">Access</p>
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className="text-lg font-semibold text-slate-900">Authenticated session</p>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-800">
                JWT Secured
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Use edit to update title, description, and status. Delete removes the task immediately from the list.
            </p>
          </article>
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
          <section className="mt-6 grid gap-4">
            {tasks.map((task) => (
              <article
                key={task.id}
                className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs uppercase tracking-wide text-slate-500">
                        Task #{task.id}
                      </p>
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                        User {task.userId}
                      </span>
                    </div>
                    <h2 className="mt-2 text-xl font-semibold text-slate-900">{task.title}</h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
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

                <div className="mt-4 rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm leading-7 text-slate-600">{task.description}</p>
                </div>

                <div className="mt-4 grid gap-3 text-sm text-slate-500 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Created</p>
                    <p className="mt-1 font-medium text-slate-700">{task.createdAt}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Updated</p>
                    <p className="mt-1 font-medium text-slate-700">{task.updatedAt}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Status</p>
                    <p className="mt-1 font-medium text-slate-700">{formatStatusLabel(task.status)}</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-3">
                    <p className="text-xs uppercase tracking-wide text-slate-400">Task ID</p>
                    <p className="mt-1 font-medium text-slate-700">#{task.id}</p>
                  </div>
                </div>
              </article>
            ))}
          </section>
        ) : null}

        <TaskEditModal
          key={activeTask?.id ?? 0}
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
