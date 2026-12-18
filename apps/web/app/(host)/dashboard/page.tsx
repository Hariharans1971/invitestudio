"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api, type InvitationSummary } from "@/lib/api";

const statusTone: Record<string, string> = {
  draft: "bg-[var(--is-color-paper-200)] text-[var(--is-color-ink-800)]",
  published: "bg-[#d1fae5] text-[#065f46]",
  unpublished: "bg-[#fef3c7] text-[#92400e]",
  expired: "bg-[#fee2e2] text-[#991b1b]",
};

const QUICK_STARTERS = [
  { templateId: "wedding-01", category: "Wedding", title: "Modern Editorial", accent: "#4f46e5" },
  { templateId: "birthday-01", category: "Birthday", title: "Celebration Pop", accent: "#059669" },
  { templateId: "engagement-01", category: "Engagement", title: "Slate Studio", accent: "#0284c7" },
  { templateId: "housewarming-01", category: "Housewarming", title: "Open House", accent: "#d97706" },
] as const;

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
    <main className="space-y-6 pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[16px] border border-[var(--is-color-paper-200)] bg-white p-6 shadow-sm">
        <div>
          <p className="eyebrow">Host workspace</p>
          <h1 className="font-display mt-1 text-3xl font-bold tracking-tight text-[var(--is-color-ink-950)]">
            My invitations
          </h1>
          <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">
            Edit cards, export free PNG/PDF copies, track family RSVPs, or manage live links.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/templates"
            className="rounded-[8px] border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] px-4 py-2.5 text-sm font-semibold text-[var(--is-color-ink-950)] hover:bg-[var(--is-color-paper-100)]"
          >
            Browse templates
          </Link>
          <Link
            href="/create"
            className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--is-color-terracotta-500)]"
          >
            + Create invitation
          </Link>
        </div>
      </div>

      {/* Overview counts */}
      <section className="grid grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Invitation summary">
        {[
          { label: "Total invitations", value: total },
          { label: "Drafts", value: counts.draft ?? 0 },
          { label: "Published", value: counts.published ?? 0 },
          { label: "Expired", value: counts.expired ?? 0 },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-5 shadow-sm"
          >
            <p className="text-sm font-medium text-[var(--is-color-ink-600)]">{stat.label}</p>
            <p className="font-display mt-1.5 text-3xl font-bold text-[var(--is-color-ink-950)]">
              {invitations === null ? "—" : stat.value}
            </p>
          </div>
        ))}
      </section>

      <nav className="flex flex-wrap gap-2" aria-label="Status filter">
        {["all", "draft", "published", "unpublished", "expired"].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            aria-pressed={filter === f}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-colors ${
              filter === f
                ? "bg-[var(--is-color-terracotta-600)] text-white"
                : "border border-[var(--is-color-paper-300)] bg-white text-[var(--is-color-ink-800)] hover:bg-[var(--is-color-paper-100)]"
            }`}
          >
            {f}
          </button>
        ))}
      </nav>

      {error && (
        <div className="rounded-[12px] border border-[var(--is-color-semantic-danger)]/30 bg-white p-4">
          <p className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>
          <button type="button" onClick={() => void load()} className="mt-2 text-sm font-semibold underline">
            Retry
          </button>
        </div>
      )}

      {!error && invitations === null && (
        <div className="space-y-3">
          {[0, 1, 2].map((n) => (
            <div key={n} className="h-20 animate-pulse rounded-[14px] bg-[var(--is-color-paper-200)]" />
          ))}
        </div>
      )}

      {invitations?.length === 0 && (
        <div className="space-y-6">
          <div className="rounded-[16px] border border-dashed border-[var(--is-color-paper-300)] bg-white p-8 text-center">
            <h2 className="font-display text-2xl font-bold text-[var(--is-color-ink-950)]">
              Start your first invitation
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-base text-[var(--is-color-ink-700)]">
              Pick a quick template below or start blank. Customize directly on the card, download
              PNG/PDF free, or publish a live RSVP link for ₹99.
            </p>
            <div className="mt-6 grid gap-4 text-left sm:grid-cols-2 lg:grid-cols-4">
              {QUICK_STARTERS.map((q) => (
                <Link
                  key={q.templateId}
                  href={`/create?template=${q.templateId}`}
                  className="group rounded-[14px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--is-color-terracotta-600)] hover:bg-white hover:shadow-md"
                >
                  <span
                    className="inline-block h-2 w-10 rounded-full"
                    style={{ background: q.accent }}
                  />
                  <p className="mt-3 text-xs font-semibold tracking-wider text-[var(--is-color-terracotta-600)] uppercase">
                    {q.category}
                  </p>
                  <p className="font-display mt-0.5 text-lg font-bold text-[var(--is-color-ink-950)] group-hover:text-[var(--is-color-terracotta-600)]">
                    {q.title} →
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <ul className="space-y-3">
        {filtered.map((inv) => (
          <li key={inv.id}>
            <Link
              href={`/dashboard/invitations/${inv.id}`}
              className="flex items-center justify-between gap-4 rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-5 transition-shadow hover:shadow-md"
            >
              <div className="min-w-0">
                <p className="truncate text-base font-bold text-[var(--is-color-ink-950)]">
                  {inv.title || "(untitled invitation)"}
                </p>
                <p className="mt-1 text-sm text-[var(--is-color-ink-600)] capitalize">
                  {inv.category} · {inv.templateId}
                  {inv.entitlementEnd ? ` · valid until ${inv.entitlementEnd}` : ""}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                {inv.slug && inv.status === "published" && (
                  <span className="hidden font-mono text-xs text-[var(--is-color-ink-600)] sm:inline">/i/{inv.slug}</span>
                )}
                <span
                  className={`rounded-full px-3.5 py-1 text-xs font-semibold capitalize ${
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
