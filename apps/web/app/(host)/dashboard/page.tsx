"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, type InvitationSummary } from "@/lib/api";

const statusTone: Record<string, string> = {
  draft: "bg-[var(--is-color-paper-200)] text-[var(--is-color-ink-700)]",
  published: "bg-[#e3f2e9] text-[var(--is-color-semantic-success)]",
  unpublished: "bg-[#f7edd6] text-[var(--is-color-semantic-warning)]",
  expired: "bg-[#f7e2e0] text-[var(--is-color-semantic-danger)]",
};

export default function DashboardPage() {
  const [invitations, setInvitations] = useState<InvitationSummary[] | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [total, setTotal] = useState<number>(0);
  const [filter, setFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [listRes, ovRes] = await Promise.all([api.listInvitations(), api.overview()]);
      setInvitations(listRes.invitations);
      setCounts(ovRes.counts);
      setTotal(ovRes.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load dashboard");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const filtered = (invitations ?? []).filter((i) => filter === "all" || i.status === filter);

  return (
    <main className="pb-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Host workspace</p>
          <h1 className="font-display mt-1 text-3xl tracking-tight">My invitations</h1>
        </div>
        <div className="flex gap-2">
          <Link
            href="/templates"
            className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3.5 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
          >
            Browse templates
          </Link>
          <Link
            href="/create"
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-4 py-2 text-sm font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)]"
          >
            Create invitation
          </Link>
        </div>
      </div>

      {/* Real backend overview counts */}
      <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4" aria-label="Invitation summary">
        {[
          { label: "Total invitations", value: total },
          { label: "Drafts", value: counts.draft ?? 0 },
          { label: "Published", value: counts.published ?? 0 },
          { label: "Expired", value: counts.expired ?? 0 },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4"
          >
            <p className="text-xs text-[var(--is-color-ink-600)]">{stat.label}</p>
            <p className="font-display mt-1 text-2xl">{invitations === null ? "—" : stat.value}</p>
          </div>
        ))}
      </section>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Status filter">
        {["all", "draft", "published", "unpublished", "expired"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded-full px-4 py-1.5 text-sm capitalize ${
              filter === f
                ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                : "border border-[var(--is-color-ink-800)]/20 bg-white hover:bg-[var(--is-color-paper-200)]"
            }`}
          >
            {f}
          </button>
        ))}
      </nav>

      {error && (
        <div className="mt-6 rounded-[12px] border border-[var(--is-color-semantic-danger)]/30 bg-white p-4">
          <p className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>
          <button type="button" onClick={() => void load()} className="mt-2 text-sm font-medium underline">
            Retry
          </button>
        </div>
      )}

      {!error && invitations === null && (
        <div className="mt-6 space-y-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-[14px] bg-[var(--is-color-paper-200)]" />
          ))}
        </div>
      )}

      {invitations?.length === 0 && (
        <div className="mt-8 rounded-[14px] border border-dashed border-[var(--is-color-ink-800)]/25 bg-white p-10 text-center">
          <p className="font-display text-xl">No invitations yet</p>
          <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">
            Create your first invitation — customising, previewing and health checks are free.
          </p>
          <Link
            href="/create"
            className="mt-4 inline-block rounded-[8px] bg-[var(--is-color-terracotta-600)] px-5 py-2.5 text-sm font-medium text-[var(--is-color-paper-50)]"
          >
            Create invitation
          </Link>
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {filtered.map((inv) => (
          <li key={inv.id}>
            <Link
              href={`/dashboard/invitations/${inv.id}`}
              className="flex items-center justify-between gap-4 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-4 transition-shadow hover:shadow-md"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{inv.title || "(untitled invitation)"}</p>
                <p className="mt-0.5 text-xs text-[var(--is-color-ink-600)] capitalize">
                  {inv.category} · {inv.templateId}
                  {inv.entitlementEnd ? ` · valid until ${inv.entitlementEnd}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {inv.slug && inv.status === "published" && (
                  <span className="hidden text-xs text-[var(--is-color-ink-600)] sm:inline">/i/{inv.slug}</span>
                )}
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                    statusTone[inv.status] ?? statusTone.draft
                  }`}
                >
                  {inv.status}
                </span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
