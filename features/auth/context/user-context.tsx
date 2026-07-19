"use client";

import {
  useCallback,
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { fetchCurrentUser } from "@/features/auth/api/me";
import { useAuth } from "@/features/auth/context/auth-context";
import { UserProfile } from "@/features/auth/types";

type UserStatus = "idle" | "loading" | "ready" | "error";

type UserContextValue = {
  user: UserProfile | null;
  status: UserStatus;
  error: string;
  refreshUser: () => Promise<void>;
  clearUser: () => void;
};

const UserContext = createContext<UserContextValue | undefined>(undefined);

type UserProviderProps = {
  children: ReactNode;
};

type HttpError = Error & { status?: number };

export function UserProvider({ children }: UserProviderProps) {
  const { token, isReady, clearAuthToken } = useAuth();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [status, setStatus] = useState<UserStatus>("idle");
  const [error, setError] = useState("");

  const loadUser = useCallback(async () => {
    if (!token) {
      setUser(null);
      setStatus("idle");
      setError("");
      return;
    }

    setStatus("loading");
    setError("");

    try {
      const profile = await fetchCurrentUser(token);
      setUser(profile);
      setStatus("ready");
    } catch (err) {
      const fallback = "Unable to load user profile.";
      const httpError = err as HttpError;

      if (httpError?.status === 401) {
        clearAuthToken();
      }

      setUser(null);
      setStatus("error");
      setError(err instanceof Error ? err.message : fallback);
    }
  }, [token, clearAuthToken]);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    queueMicrotask(() => {
      void loadUser();
    });
  }, [isReady, loadUser]);

  const value = useMemo<UserContextValue>(
    () => ({
      user,
      status,
      error,
      refreshUser: loadUser,
      clearUser: () => {
        setUser(null);
        setStatus("idle");
        setError("");
      },
    }),
    [user, status, error, loadUser],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useUser must be used inside UserProvider");
  }

  return context;
}
