import type { Metadata } from "next";
import LoginForm from "@/features/auth/components/login-form";

export const metadata: Metadata = {
  title: "Login | Task Tracker",
  description: "Login to your Task Tracker account",
};

export default function LoginPage() {
  return <LoginForm />;
}