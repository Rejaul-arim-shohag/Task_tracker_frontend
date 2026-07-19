"use client";

import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type AuthContextValue = {
  token: string | null;
  isAuthenticated: boolean;
  isReady: boolean;
  setAuthToken: (token: string) => void;
  clearAuthToken: () => void;
};

const STORAGE_KEY = "task_tracker_token";

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

type AuthProviderProps = {
  children: ReactNode;
};

export function AuthProvider({ children }: AuthProviderProps) {
  const [token, setToken] = useState<string | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const savedToken = window.localStorage.getItem(STORAGE_KEY);

    queueMicrotask(() => {
      if (savedToken) {
        setToken(savedToken);
      }
      setIsReady(true);
    });
  }, []);

  const value = useMemo<AuthContextValue>(() => {
    const setAuthToken = (nextToken: string) => {
      setToken(nextToken);
      window.localStorage.setItem(STORAGE_KEY, nextToken);
      setIsReady(true);
    };

    const clearAuthToken = () => {
      setToken(null);
      window.localStorage.removeItem(STORAGE_KEY);
      setIsReady(true);
    };

    return {
      token,
      isAuthenticated: Boolean(token),
      isReady,
      setAuthToken,
      clearAuthToken,
    };
  }, [token, isReady]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
