"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type InvitationSummary } from "@/lib/api";

export default function DraftsPage() {
  const [drafts, setDrafts] = useState<InvitationSummary[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listInvitations()
      .then((r) => setDrafts(r.invitations.filter((i) => i.status === "draft")))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load drafts"));
  }, []);

  return (
    <main className="pb-12">
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Host workspace</p>
          <h1 className="font-display mt-1 text-3xl tracking-tight">Drafts</h1>
        </div>
        <Link
          href="/create"
          className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)]"
        >
          New draft
        </Link>
      </div>

      {error && <p className="mt-6 text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
      {!error && drafts === null && <p className="mt-6 text-sm text-[var(--is-color-ink-600)]">Loading…</p>}
      {drafts?.length === 0 && (
        <div className="mt-8 rounded-[14px] border border-dashed border-[var(--is-color-ink-800)]/25 bg-white p-10 text-center">
          <p className="font-display text-xl">No drafts yet</p>
          <Link href="/create" className="mt-4 inline-block text-sm font-medium text-[var(--is-color-terracotta-600)] underline">
            Start a new invitation →
          </Link>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {drafts?.map((inv) => (
          <li
            key={inv.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-4"
          >
            <div>
              <p className="font-medium">{inv.title || "(untitled draft)"}</p>
              <p className="mt-0.5 text-xs text-[var(--is-color-ink-600)] capitalize">
                {inv.category} · {inv.templateId} · updated {new Date(inv.updatedAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex gap-2">
              <Link
                href={`/create?invitation=${inv.id}`}
                className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 px-3 py-1.5 text-xs font-medium hover:bg-[var(--is-color-paper-100)]"
              >
                Resume editing
              </Link>
              <Link
                href={`/dashboard/invitations/${inv.id}`}
                className="rounded-[8px] bg-[var(--is-color-paper-200)] px-3 py-1.5 text-xs font-medium"
              >
                Details
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
