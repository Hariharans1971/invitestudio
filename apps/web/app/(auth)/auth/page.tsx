"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { sanitizeRedirectPath } from "@/lib/auth-redirect";
import { useAuth } from "@/providers/AuthProvider";
import { CardCorners } from "@/components/card/CardOrnament";

type AuthMode = "login" | "signup" | "forgot" | "reset";

function AuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const safeNext = sanitizeRedirectPath(searchParams.get("next"), "/dashboard");
  const reason = searchParams.get("reason");
  const { status, setAuthenticatedUser } = useAuth();

  const [mode, setMode] = useState<AuthMode>(
    searchParams.get("mode") === "signup" ? "signup" : "login",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [notice, setNotice] = useState<string | null>(
    reason === "session_expired" ? "Your session expired. Please sign in again." : null,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Redirect already-authenticated hosts directly to their destination
  useEffect(() => {
    if (status === "authenticated") {
      router.replace(safeNext);
    }
  }, [status, safeNext, router]);

  function switchMode(nextMode: AuthMode) {
    setError(null);
    setNotice(null);
    setMode(nextMode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        const res = await api.signup(email, password, name);
        setAuthenticatedUser(res.user);
        router.replace(safeNext);
        router.refresh();
      } else if (mode === "login") {
        const res = await api.login(email, password);
        setAuthenticatedUser(res.user);
        router.replace(safeNext);
        router.refresh();
      } else if (mode === "forgot") {
        const res = await api.forgotPassword(email);
        setNotice(res.message);
        setMode("reset");
      } else {
        const res = await api.resetPassword(email, resetCode, password);
        setAuthenticatedUser(res.user);
        router.replace(safeNext);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  const titleByMode: Record<AuthMode, string> = {
    login: "Sign in to continue",
    signup: "Create your account",
    forgot: "Reset your password",
    reset: "Enter your reset code",
  };

  const eyebrowByMode: Record<AuthMode, string> = {
    login: "Welcome back",
    signup: "Host studio",
    forgot: "Password recovery",
    reset: "Set a new password",
  };

  const subtitleByMode: Record<AuthMode, string> = {
    login: "Enter your email and password to access your host workspace.",
    signup: "Join InviteStudio. Create and publish invitations for ₹99 (test mode).",
    forgot: "Enter your account email and we will send a 6-digit verification code.",
    reset: "Enter the 6-digit code sent to your email and choose a new password.",
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="auth-paper relative w-full max-w-md">
        <CardCorners layout="editorial" color="var(--is-color-gold-500)" />
        <Link href="/" className="font-display text-2xl tracking-tight">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </Link>

        <form onSubmit={handleSubmit} className="mt-7 border-t border-[var(--atelier-rule)] pt-6">
          <p className="eyebrow">{eyebrowByMode[mode]}</p>
          <h1 className="font-display mt-2 text-3xl tracking-tight">{titleByMode[mode]}</h1>
          <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">{subtitleByMode[mode]}</p>

          {notice && (
            <p
              role="status"
              className="mt-4 rounded-[8px] bg-[#f7edd6] px-3 py-2 text-sm text-[var(--is-color-ink-900)]"
            >
              {notice}
            </p>
          )}

          <div className="mt-6 flex flex-col gap-4">
            <div>
              <label htmlFor="email" className="text-sm font-medium">
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                placeholder="you@example.com"
                autoComplete={mode === "signup" ? "email" : "username"}
              />
            </div>

            {mode === "reset" && (
              <div>
                <label htmlFor="reset-code" className="text-sm font-medium">
                  Verification code
                </label>
                <input
                  id="reset-code"
                  type="text"
                  inputMode="numeric"
                  required
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 font-mono tracking-widest focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                  placeholder="123456"
                  autoComplete="one-time-code"
                />
              </div>
            )}

            {mode !== "forgot" && (
              <div>
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium">
                    {mode === "reset" ? "New password" : "Password"}
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => switchMode("forgot")}
                      className="text-xs font-medium text-[var(--is-color-terracotta-600)] hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                  placeholder="••••••••"
                  autoComplete={mode === "signup" || mode === "reset" ? "new-password" : "current-password"}
                />
                {(mode === "signup" || mode === "reset") && (
                  <p className="mt-1 text-[0.7rem] text-[var(--is-color-ink-600)]">
                    At least 8 characters
                  </p>
                )}
              </div>
            )}

            {mode === "signup" && (
              <div>
                <label htmlFor="name" className="text-sm font-medium">
                  Your name <span className="font-normal text-[var(--is-color-ink-600)]">(optional)</span>
                </label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                  autoComplete="name"
                />
              </div>
            )}

            {error && (
              <p role="alert" className="text-sm text-[var(--is-color-semantic-danger)]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-11 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-5 font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
            >
              {loading
                ? mode === "signup"
                  ? "Creating…"
                  : mode === "login"
                    ? "Signing in…"
                    : mode === "forgot"
                      ? "Sending code…"
                      : "Updating password…"
                : mode === "signup"
                  ? "Create account"
                  : mode === "login"
                    ? "Sign in"
                    : mode === "forgot"
                      ? "Send reset code"
                      : "Reset password & sign in"}
            </button>
          </div>

          <div className="mt-4 space-y-2 text-center text-sm text-[var(--is-color-ink-600)]">
            {(mode === "login" || mode === "signup") && (
              <p>
                {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
                <button
                  type="button"
                  onClick={() => switchMode(mode === "login" ? "signup" : "login")}
                  className="font-medium text-[var(--is-color-terracotta-600)] hover:underline"
                >
                  {mode === "login" ? "Sign up" : "Sign in"}
                </button>
              </p>
            )}
            {(mode === "forgot" || mode === "reset") && (
              <p>
                Remembered your password?{" "}
                <button
                  type="button"
                  onClick={() => switchMode("login")}
                  className="font-medium text-[var(--is-color-terracotta-600)] hover:underline"
                >
                  Back to sign in
                </button>
              </p>
            )}
          </div>
        </form>

        <p className="mt-6 text-center text-[0.75rem] text-[var(--is-color-ink-600)]">
          Payments run in test mode. No real charges.
        </p>
      </div>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense>
      <AuthInner />
    </Suspense>
  );
}
