"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type InvitationSummary } from "@/lib/api";

export default function PublishedInvitationsPage() {
  const [items, setItems] = useState<InvitationSummary[] | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listInvitations()
      .then((r) => setItems(r.invitations.filter((i) => i.status === "published")))
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load published invitations"));
  }, []);

  return (
    <main className="pb-12">
      <p className="eyebrow">Host workspace</p>
      <h1 className="font-display mt-1 text-3xl tracking-tight">Published invitations</h1>

      {notice && (
        <p role="status" className="mt-4 rounded-[8px] bg-[#e3f2e9] px-3 py-2 text-sm text-[var(--is-color-semantic-success)]">
          {notice}
        </p>
      )}
      {error && <p className="mt-6 text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
      {!error && items === null && <p className="mt-6 text-sm text-[var(--is-color-ink-600)]">Loading…</p>}
      {items?.length === 0 && (
        <div className="mt-8 rounded-[14px] border border-dashed border-[var(--is-color-ink-800)]/25 bg-white p-10 text-center">
          <p className="font-display text-xl">No published invitations yet</p>
          <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">
            Complete a draft and publish it to get a shareable guest link.
          </p>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {items?.map((inv) => {
          const path = inv.slug ? `/i/${inv.slug}` : null;
          return (
            <li
              key={inv.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-4"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{inv.title || "(untitled invitation)"}</p>
                <p className="mt-0.5 text-xs text-[var(--is-color-ink-600)] capitalize">
                  {inv.category} · {path ?? "no slug"}
                  {inv.entitlementEnd ? ` · valid until ${inv.entitlementEnd}` : ""}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {path && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        const url = `${window.location.origin}${path}`;
                        void navigator.clipboard?.writeText(url).then(() => setNotice("Invitation link copied."));
                      }}
                      className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 px-3 py-1.5 text-xs font-medium hover:bg-[var(--is-color-paper-100)]"
                    >
                      Copy link
                    </button>
                    <Link
                      href={path}
                      target="_blank"
                      className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 px-3 py-1.5 text-xs font-medium hover:bg-[var(--is-color-paper-100)]"
                    >
                      Open ↗
                    </Link>
                  </>
                )}
                <Link
                  href={`/dashboard/invitations/${inv.id}`}
                  className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-1.5 text-xs font-medium text-[var(--is-color-paper-50)]"
                >
                  Manage &amp; RSVPs
                </Link>
              </div>
            </li>
          );
        })}
      </ul>
    </main>
  );
}
