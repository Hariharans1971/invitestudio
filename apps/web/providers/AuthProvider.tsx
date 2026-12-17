"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { api, ApiError, type User } from "@/lib/api";

export type AuthStatus = "loading" | "authenticated" | "unauthenticated" | "error";

interface AuthContextValue {
  status: AuthStatus;
  user: User | null;
  reason: string | null;
  error: string | null;
  isSigningOut: boolean;
  refresh: () => Promise<User | null>;
  setAuthenticatedUser: (user: User) => void;
  signOut: (redirectTo?: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<User | null>(null);
  const [reason, setReason] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const refresh = useCallback(async (): Promise<User | null> => {
    setError(null);
    try {
      const res = await api.me();
      if (res.ok && res.user) {
        setUser(res.user);
        setReason(null);
        setStatus("authenticated");
        return res.user;
      }
      setUser(null);
      setReason(res.reason ?? null);
      setStatus("unauthenticated");
      return null;
    } catch (err) {
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setUser(null);
        setReason(null);
        setStatus("unauthenticated");
        return null;
      }
      // Transient network / 5xx error: do NOT mark as unauthenticated (prevents false redirects to /auth)
      setError(err instanceof Error ? err.message : "Could not verify your session.");
      setStatus((prev) => (prev === "authenticated" ? "authenticated" : "error"));
      return null;
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    setIsSigningOut(false);
  }, [pathname]);

  const setAuthenticatedUser = useCallback((nextUser: User) => {
    setIsSigningOut(false);
    setUser(nextUser);
    setReason(null);
    setError(null);
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(
    async (redirectTo = "/") => {
      setIsSigningOut(true);
      try {
        await api.logout();
      } finally {
        setUser(null);
        setReason(null);
        setError(null);
        setStatus("unauthenticated");
        router.replace(redirectTo);
        router.refresh();
      }
    },
    [router],
  );

  return (
    <AuthContext.Provider
      value={{
        status,
        user,
        reason,
        error,
        isSigningOut,
        refresh,
        setAuthenticatedUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
