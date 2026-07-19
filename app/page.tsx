"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { useUser } from "@/features/auth/context/user-context";

export default function Home() {
  const router = useRouter();
  const { isAuthenticated, isReady, clearAuthToken } = useAuth();
  const { user, status, error, refreshUser } = useUser();

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (!isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthenticated, isReady, router]);

  if (!isReady || status === "loading") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
        <p className="text-sm font-medium text-slate-600">Loading your workspace...</p>
      </main>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  if (status === "error") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
        <section className="w-full max-w-lg rounded-2xl border border-rose-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-semibold text-slate-900">Could not load your profile</h1>
          <p className="mt-2 text-sm text-rose-700">{error}</p>
          <div className="mt-5 flex gap-3">
            <button
              type="button"
              onClick={() => void refreshUser()}
              className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => {
                clearAuthToken();
                router.replace("/login");
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              Go to login
            </button>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#f8fafc_0%,#ecfeff_50%,#eff6ff_100%)] px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-12 top-12 h-64 w-64 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute right-0 top-10 h-72 w-72 rounded-full bg-cyan-300/35 blur-3xl" />
      </div>

      <section className="relative mx-auto w-full max-w-4xl rounded-3xl border border-slate-200/80 bg-white/90 p-6 shadow-2xl shadow-slate-300/25 backdrop-blur sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
              Protected Route
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">Task Tracker Dashboard</h1>
            <p className="mt-2 text-sm text-slate-600">
              This page is only visible to logged-in users.
            </p>
          </div>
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

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs uppercase tracking-wide text-slate-500">User ID</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{user?.id ?? "-"}</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:col-span-2">
            <p className="text-xs uppercase tracking-wide text-slate-500">Name</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{user?.name ?? "-"}</p>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:col-span-3">
            <p className="text-xs uppercase tracking-wide text-slate-500">Email</p>
            <p className="mt-2 text-lg font-semibold text-slate-900">{user?.email ?? "-"}</p>
          </article>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void refreshUser()}
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Refresh Profile
          </button>
          <Link
            href="/login"
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Go to Login
          </Link>
        </div>
      </section>
    </main>
  );
}
