import type { Metadata } from "next";
import { Suspense } from "react";
import LoginForm from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Login | Task Tracker",
  description: "Login to your Task Tracker account",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-slate-100 px-6">
          <p className="text-sm font-medium text-slate-600">Loading login...</p>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}