"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";
import { CardCorners } from "@/components/card/CardOrnament";

function AuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (mode === "signup") {
        await api.signup(email, password, name);
      } else {
        await api.login(email, password);
      }
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-10">
      <div className="auth-paper relative w-full max-w-md">
        <CardCorners layout="editorial" color="var(--is-color-gold-500)" />
        <Link href="/" className="font-display text-2xl tracking-tight">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </Link>

        <form onSubmit={handleSubmit} className="mt-7 border-t border-[var(--atelier-rule)] pt-6">
          <p className="eyebrow">{mode === "signup" ? "Host studio" : "Welcome back"}</p>
          <h1 className="font-display mt-2 text-3xl tracking-tight">
            {mode === "signup" ? "Create your account" : "Sign in to continue"}
          </h1>
          <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
            {mode === "signup"
              ? "Join InviteStudio. Create and publish invitations for ₹99 (test mode)."
              : "Enter your email and password to access your dashboard."}
          </p>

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

            <div>
              <label htmlFor="password" className="text-sm font-medium">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                placeholder="••••••••"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
              />
              {mode === "signup" && (
                <p className="mt-1 text-[0.7rem] text-[var(--is-color-ink-600)]">
                  At least 8 characters
                </p>
              )}
            </div>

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

            {error && <p role="alert" className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="min-h-11 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-5 font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
            >
              {loading ? (mode === "signup" ? "Creating…" : "Signing in…") : mode === "signup" ? "Create account" : "Sign in"}
            </button>
          </div>

          <p className="mt-4 text-sm text-center text-[var(--is-color-ink-600)]">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <button
              type="button"
              onClick={() => setMode(mode === "login" ? "signup" : "login")}
              className="text-[var(--is-color-terracotta-600)] font-medium hover:underline"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </button>
          </p>
        </form>

        <p className="mt-6 text-[0.75rem] text-[var(--is-color-ink-600)] text-center">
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
