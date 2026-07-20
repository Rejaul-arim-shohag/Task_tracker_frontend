"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/features/auth/context/auth-context";
import { signupUser } from "@/features/auth/api/signup";
import { SignupStatus } from "@/features/auth/types";

export default function SignupForm() {
  const [status, setStatus] = useState<SignupStatus>("idle");
  const [message, setMessage] = useState("");
  const router = useRouter();
  const { isAuthenticated, isReady } = useAuth();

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
      return "Creating account...";
    }
    if (status === "success") {
      return "Account created";
    }
    return "Create account";
  }, [status]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;

    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "").trim();

    setStatus("loading");
    setMessage("");

    try {
      await signupUser({ name, email, password });
      setStatus("success");
      setMessage("Your account has been created successfully. Redirecting...");
      form.reset();
      router.replace("/login?registered=1");
    } catch (error) {
      const fallback = "We could not create your account. Please try again.";
      setStatus("error");
      setMessage(error instanceof Error ? error.message : fallback);
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[linear-gradient(125deg,#f8fafc_0%,#e2e8f0_50%,#dbeafe_100%)] px-4 py-10 sm:px-6">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-8 top-10 h-64 w-64 rounded-full bg-emerald-300/35 blur-3xl" />
        <div className="absolute right-0 top-0 h-80 w-80 rounded-full bg-cyan-300/35 blur-3xl" />
        <div className="absolute bottom-10 left-1/3 h-52 w-52 rounded-full bg-amber-300/30 blur-3xl" />
      </div>

      <section className="relative grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200/80 bg-white/90 shadow-2xl shadow-slate-400/30 backdrop-blur sm:rounded-4xl lg:grid-cols-2">
        <div className="hidden bg-[radial-gradient(circle_at_top_right,#334155,#0f172a_60%)] p-10 text-slate-100 lg:flex lg:flex-col lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-emerald-300">
              Task Tracker
            </p>
            <h1 className="mt-5 text-4xl font-bold leading-tight">
              Turn plans into progress.
            </h1>
            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">
              Sign up to manage tasks, set priorities, and stay focused with a
              cleaner workflow every day.
            </p>
          </div>
          <p className="text-sm text-slate-300">
            Already have an account?{" "}
            <Link
              href="/"
              className="font-semibold text-emerald-300 transition hover:text-emerald-200"
            >
              Go to dashboard
            </Link>
          </p>
        </div>

        <div className="p-7 sm:p-10 lg:p-12">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-slate-900">Create account</h2>
            <p className="mt-2 text-sm text-slate-600">
              We will send your details to your signup API endpoint.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-800">Name</span>
              <input
                type="text"
                name="name"
                autoComplete="name"
                placeholder="Jane Doe"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                required
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-800">Email</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="jane@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                required
              />
            </label>

            <label className="block space-y-2">
              <span className="text-sm font-medium text-slate-800">Password</span>
              <input
                type="password"
                name="password"
                autoComplete="new-password"
                placeholder="secret123"
                minLength={8}
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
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
            Back to{" "}
            <Link
              href="/"
              className="font-semibold text-emerald-700 transition hover:text-emerald-600"
            >
              home
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}
