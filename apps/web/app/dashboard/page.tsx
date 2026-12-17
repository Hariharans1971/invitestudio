"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, type InvitationSummary } from "@/lib/api";

const statusTone: Record<string, string> = {
  draft: "bg-[var(--is-color-paper-200)] text-[var(--is-color-ink-700)]",
  published: "bg-[#e3f2e9] text-[var(--is-color-semantic-success)]",
  unpublished: "bg-[#f7edd6] text-[var(--is-color-semantic-warning)]",
  expired: "bg-[#f7e2e0] text-[var(--is-color-semantic-danger)]",
};

export default function DashboardPage() {
  const router = useRouter();
  const [invitations, setInvitations] = useState<InvitationSummary[] | null>(null);
  const [filter, setFilter] = useState<string>("all");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Sequential: identify first, then load data only for authenticated users
    // (avoids a noisy 401 for visitors who are simply not signed in).
    let cancelled = false;
    (async () => {
      try {
        const me = await api.me();
        if (cancelled) return;
        if (!me.user) {
          router.replace("/auth?next=/dashboard");
          return;
        }
        const r = await api.listInvitations();
        if (!cancelled) setInvitations(r.invitations);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  const filtered = (invitations ?? []).filter((i) => filter === "all" || i.status === filter);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-50)]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link href="/" className="font-display text-lg">
            Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/dashboard/orders" className="hover:underline">Orders</Link>
            <Link href="/dashboard/settings" className="hover:underline">Settings</Link>
            <Link href="/create" className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-1.5 font-medium text-[var(--is-color-paper-50)]">
              New invitation
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <p className="eyebrow">Host studio</p>
        <h1 className="font-display mt-1 text-3xl tracking-tight">My invitations</h1>

        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Status filter">
          {["all", "draft", "published", "unpublished", "expired"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={`rounded-full px-4 py-1.5 text-sm capitalize ${
                filter === f ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]" : "border border-[var(--is-color-ink-800)]/20 hover:bg-[var(--is-color-paper-200)]"
              }`}
            >
              {f}
            </button>
          ))}
        </nav>

        {error && <p className="mt-6 text-[var(--is-color-semantic-danger)]">{error}</p>}
        {!error && invitations === null && <p className="mt-8 text-[var(--is-color-ink-600)]">Loading…</p>}
        {invitations?.length === 0 && (
          <div className="mt-10 rounded-[14px] border border-dashed border-[var(--is-color-ink-800)]/25 p-10 text-center">
            <p className="font-display text-xl">No invitations yet</p>
            <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">Create your first invitation — customising is free.</p>
            <Link href="/create" className="mt-4 inline-block rounded-[8px] bg-[var(--is-color-terracotta-600)] px-5 py-2.5 text-sm font-medium text-[var(--is-color-paper-50)]">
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
                  <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusTone[inv.status] ?? statusTone.draft}`}>
                    {inv.status}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
