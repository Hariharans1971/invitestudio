"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, type User } from "@/lib/api";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [confirmText, setConfirmText] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    api.me().then((r) => {
      if (!r.user) router.replace("/auth?next=/dashboard/settings");
      else setUser(r.user);
    });
  }, [router]);

  async function signOut() {
    await api.logout();
    router.replace("/");
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/dashboard" className="text-sm text-[var(--is-color-ink-600)] underline-offset-4 hover:underline">← Dashboard</Link>
      <h1 className="font-display mt-3 text-3xl tracking-tight">Profile &amp; settings</h1>

      {user && (
        <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
          <h2 className="font-display text-lg">Account</h2>
          <p className="mt-2 text-sm">{user.name || "(no name set)"}</p>
          <p className="text-sm text-[var(--is-color-ink-600)]">{user.email}</p>
          <button onClick={signOut} className="mt-4 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-4 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
            Sign out
          </button>
        </section>
      )}

      <section className="mt-6 rounded-[14px] border border-[var(--is-color-semantic-danger)]/30 bg-white p-5">
        <h2 className="font-display text-lg text-[var(--is-color-semantic-danger)]">Delete account &amp; data</h2>
        <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
          This permanently removes your invitations, photographs, orders and guest responses.
          Guest responses are also deleted 90 days after your events end, per our retention policy.
          This action cannot be undone.
        </p>
        <label className="mt-4 block text-sm">
          Type <strong>DELETE</strong> to confirm
          <input
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2.5"
          />
        </label>
        <button
          disabled={confirmText !== "DELETE"}
          onClick={() => setMessage("Deletion requests are processed manually in this build — contact support@invitestudio.invalid (FR-AUTH-004 flow recorded).")}
          className="mt-3 rounded-[8px] bg-[var(--is-color-semantic-danger)] px-4 py-2 text-sm font-medium text-white disabled:opacity-40"
        >
          Request deletion
        </button>
        {message && <p className="mt-3 text-sm text-[var(--is-color-ink-700)]" role="status">{message}</p>}
      </section>
    </main>
  );
}
