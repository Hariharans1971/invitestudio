"use client";

import { useState } from "react";
import { useAuth } from "@/providers/AuthProvider";

export default function SettingsPage() {
  const { user, signOut: authSignOut } = useAuth();
  const [confirmText, setConfirmText] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function signOut() {
    await authSignOut("/");
  }

  return (
    <main className="max-w-2xl pb-12">
      <p className="eyebrow">Host workspace</p>
      <h1 className="font-display mt-1 text-3xl tracking-tight">Profile &amp; settings</h1>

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
