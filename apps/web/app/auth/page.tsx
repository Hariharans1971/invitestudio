"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

function AuthInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";

  const [step, setStep] = useState<"email" | "otp">("email");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.requestOtp(email);
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send code");
    } finally {
      setLoading(false);
    }
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await api.verifyOtp(email, code, name);
      router.push(next);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-md">
        <Link href="/" className="font-display text-2xl">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </Link>

        {step === "email" ? (
          <form onSubmit={requestOtp} className="mt-8">
            <h1 className="font-display text-3xl tracking-tight">Sign in to continue</h1>
            <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
              We&apos;ll email you a 6-digit code. No password to remember.
            </p>
            <div className="mt-6 flex flex-col gap-4">
              <div>
                <label htmlFor="email" className="text-sm font-medium">Email</label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              {error && <p role="alert" className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="min-h-11 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-5 font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
              >
                {loading ? "Sending…" : "Send code"}
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-8">
            <h1 className="font-display text-3xl tracking-tight">Enter your code</h1>
            <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
              Sent to <strong>{email}</strong>. It expires in 10 minutes.
            </p>
            <div className="mt-6 flex flex-col gap-4">
              <input
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                maxLength={6}
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                className="min-h-14 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-4 text-center font-display text-2xl tracking-[0.5em] focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                placeholder="000000"
                aria-label="6-digit verification code"
                autoFocus
              />
              <div>
                <label htmlFor="name" className="text-sm font-medium">Your name <span className="font-normal text-[var(--is-color-ink-600)]">(optional)</span></label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5 focus:outline-2 focus:outline-[var(--is-color-terracotta-500)]"
                  autoComplete="name"
                />
              </div>
              {error && <p role="alert" className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
              <button
                type="submit"
                disabled={loading || code.length !== 6}
                className="min-h-11 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-5 font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
              >
                {loading ? "Verifying…" : "Verify & continue"}
              </button>
              <button
                type="button"
                onClick={() => setStep("email")}
                className="text-sm text-[var(--is-color-ink-600)] underline-offset-4 hover:underline"
              >
                Use a different email
              </button>
            </div>
          </form>
        )}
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
