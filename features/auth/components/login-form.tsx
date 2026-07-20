"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { loginUser } from "@/features/auth/api/login";
import { useAuth } from "@/features/auth/context/auth-context";
import { LoginStatus } from "@/features/auth/types";

export default function LoginForm() {
  const [status, setStatus] = useState<LoginStatus>("idle");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const params = useSearchParams();
  const { isAuthenticated, isReady, setAuthToken } = useAuth();

  const showSignupSuccess = params.get("registered") === "1";

  useEffect(() => {
    if (!isReady) {
      return;
    }

    if (isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, isReady, router]);

  const buttonLabel = useMemo(() => {
    if (status === "loading") {
      return "Signing in...";
    }
    if (status === "success") {
      return "Signed in";
    }
    return "Login";
  }, [status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    const formData = new FormData(form);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "").trim();

    setStatus("loading");
    setMessage("");

    try {
      const { token } = await loginUser({ email, password });
      setAuthToken(token);
      setStatus("success");
      setMessage("Login successful. Redirecting...");
      router.replace("/");
    } catch (error) {
      const fallback = "We could not log you in. Please try again.";
      setStatus("error");
      setMessage(error instanceof Error ? error.message : fallback);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(120deg,#fff7ed_0%,#e0f2fe_45%,#f0fdfa_100%)] px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-10 top-8 h-64 w-64 rounded-full bg-orange-300/35 blur-3xl" />
        <div className="absolute right-2 top-10 h-72 w-72 rounded-full bg-cyan-300/35 blur-3xl" />
        <div className="absolute bottom-6 left-1/3 h-56 w-56 rounded-full bg-emerald-300/30 blur-3xl" />
      </div>

      <section className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-2xl shadow-slate-400/25 backdrop-blur sm:rounded-4xl lg:grid-cols-2">
        <div className="hidden bg-[radial-gradient(circle_at_top_right,#1e293b,#020617_65%)] p-10 text-slate-100 lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-300">
              Task Tracker
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight">
              Welcome back, stay on track.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">
              Log in to continue managing your priorities and keep your team
              aligned.
            </p>
          </div>
          <p className="text-sm text-slate-300">
            Need an account?{" "}
            <Link
              href="/signup"
              className="font-semibold text-orange-300 transition hover:text-orange-200"
            >
              Create one
            </Link>
          </p>
        </div>

        <div className="p-7 sm:p-10 lg:p-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Login</h2>
            <p className="mt-2 text-sm text-slate-600">
              Access your Task Tracker workspace.
            </p>
          </div>

          {showSignupSuccess ? (
            <p className="mb-5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
              Account created successfully. Please log in.
            </p>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-800">Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="jane@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                required
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-800">Password</span>
              <input
                type="password"
                name="password"
                autoComplete="current-password"
                placeholder="secret123"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                required
              />
            </label>

            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-500 focus:outline-none focus:ring-4 focus:ring-slate-300"
            >
              {buttonLabel}
            </button>
          </form>

          {message ? (
            <p
              className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                status === "success"
                  ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                  : "border-rose-300 bg-rose-50 text-rose-700"
              }`}
            >
              {message}
            </p>
          ) : null}

          <p className="mt-6 text-center text-sm text-slate-600">
            New here?{" "}
            <Link
              href="/signup"
              className="font-semibold text-orange-700 transition hover:text-orange-600"
            >
              Sign up
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
