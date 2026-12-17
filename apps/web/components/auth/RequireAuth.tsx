"use client";

import { Suspense, useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";

interface RequireAuthProps {
  children: ReactNode;
  adminOnly?: boolean;
}

function RequireAuthInner({ children, adminOnly = false }: RequireAuthProps) {
  const { status, user, reason, error, isSigningOut, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = searchParams.toString();
  const nextPath = query ? `${pathname}?${query}` : pathname;

  useEffect(() => {
    if (status === "unauthenticated" && !isSigningOut) {
      const qs = new URLSearchParams({ next: nextPath });
      if (reason === "session_expired") qs.set("reason", "session_expired");
      router.replace(`/auth?${qs.toString()}`);
    }
  }, [status, reason, isSigningOut, nextPath, router]);

  if (status === "loading" || status === "unauthenticated") {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-5 py-16">
        <p className="text-sm text-[var(--is-color-ink-600)]">
          {isSigningOut ? "Signing out…" : "Checking your session…"}
        </p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-5 py-16 text-center">
        <h1 className="font-display text-2xl">Unable to verify your session</h1>
        <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
          {error ?? "A temporary network error occurred. Your session has not been signed out."}
        </p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={() => void refresh()}
            className="min-h-10 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)]"
          >
            Retry
          </button>
          <Link
            href="/"
            className="min-h-10 rounded-[8px] border border-[var(--is-color-ink-800)]/20 px-4 py-2 text-sm font-medium"
          >
            Home
          </Link>
        </div>
      </main>
    );
  }

  if (adminOnly && !user?.is_admin) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-display text-2xl">Administrator access required</h1>
        <p className="mt-2 text-[var(--is-color-ink-700)]">
          Sign in with an administrator account, or return to your dashboard.
        </p>
        <Link href="/dashboard" className="mt-4 inline-block underline">
          Go to dashboard
        </Link>
      </main>
    );
  }

  return <>{children}</>;
}

/**
 * Client-side route guard that distinguishes unauthenticated users (redirect to /auth)
 * from temporary network/5xx failures (render retry UI instead of dropping the session).
 */
export function RequireAuth({ children, adminOnly = false }: RequireAuthProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-[60vh] max-w-2xl items-center justify-center px-5 py-16">
          <p className="text-sm text-[var(--is-color-ink-600)]">Checking your session…</p>
        </main>
      }
    >
      <RequireAuthInner adminOnly={adminOnly}>{children}</RequireAuthInner>
    </Suspense>
  );
}
