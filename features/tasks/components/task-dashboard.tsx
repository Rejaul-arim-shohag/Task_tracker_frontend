"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { getTasks } from "@/features/tasks/api/get-tasks";
import { TaskItem } from "@/features/tasks/types";

type TasksStatus = "idle" | "loading" | "ready" | "error";

export default function TaskDashboard() {
  const router = useRouter();
  const { token, isAuthenticated, isReady, clearAuthToken } = useAuth();
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [tasksStatus, setTasksStatus] = useState<TasksStatus>("idle");
  const [tasksError, setTasksError] = useState("");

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
      </div>

      <section className="relative mx-auto w-full max-w-5xl rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-2xl shadow-slate-300/25 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
              Protected Route
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Task Tracker Dashboard</h1>
            <p className="mt-2 text-sm text-slate-600">
              All tasks are loaded from your authenticated tasks API.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void loadTasks()}
              className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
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

        <div className="mt-8 flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div>
            <p className="text-sm font-medium text-slate-500">Tasks Overview</p>
            <p className="mt-1 text-2xl font-bold text-slate-900">{tasks.length}</p>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-emerald-800">
            JWT Secured
          </span>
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
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">
                      Task #{task.id}
                    </p>
                    <h2 className="mt-1 text-lg font-semibold text-slate-900">{task.title}</h2>
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
                    {task.status}
                  </span>
                </div>

                <p className="mt-3 text-sm leading-7 text-slate-600">{task.description}</p>

                <div className="mt-4 grid gap-3 text-sm text-slate-500 sm:grid-cols-3">
                  <p>
                    <span className="font-medium text-slate-700">User:</span> {task.userId}
                  </p>
                  <p>
                    <span className="font-medium text-slate-700">Created:</span> {task.createdAt}
                  </p>
                  <p>
                    <span className="font-medium text-slate-700">Updated:</span> {task.updatedAt}
                  </p>
                </div>
              </article>
            ))}
          </section>
        ) : null}
      </section>
    </main>
  );
}
