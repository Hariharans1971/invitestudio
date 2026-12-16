"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api } from "@/lib/api";

type Details = Awaited<ReturnType<typeof api.invitationDetails>>;
type Responses = Awaited<ReturnType<typeof api.responses>>;

export default function InvitationDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [details, setDetails] = useState<Details | null>(null);
  const [responses, setResponses] = useState<Responses | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [d, r] = await Promise.all([api.invitationDetails(id), api.responses(id)]);
      setDetails(d);
      setResponses(r);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) return <main className="mx-auto max-w-3xl px-4 py-12"><p className="text-[var(--is-color-semantic-danger)]">{error}</p><Link href="/dashboard" className="underline">Dashboard</Link></main>;
  if (!details || !responses) return <main className="mx-auto max-w-3xl px-4 py-12"><p>Loading…</p></main>;

  const inv = details.invitation;
  const publicUrl = typeof window !== "undefined" ? `${window.location.origin}/i/${inv.slug}` : `/i/${inv.slug}`;

  async function act(fn: () => Promise<unknown>, message: string) {
    try {
      await fn();
      setNotice(message);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Action failed");
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/dashboard" className="text-sm text-[var(--is-color-ink-600)] underline-offset-4 hover:underline">← Dashboard</Link>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl tracking-tight">{inv.title || "(untitled invitation)"}</h1>
          <p className="mt-1 text-sm text-[var(--is-color-ink-600)] capitalize">
            {inv.category} · <span className="capitalize">{inv.status}</span>
            {inv.entitlementEnd ? ` · valid until ${inv.entitlementEnd}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Link href={`/create?invitation=${id}`} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
            Edit
          </Link>
          {inv.status === "published" ? (
            <button onClick={() => act(() => api.unpublish(id), "Invitation unpublished.")} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
              Unpublish
            </button>
          ) : details.entitlementActive ? (
            <button onClick={() => act(() => api.publish(id), "Invitation published.")} className="rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-1.5 text-sm font-medium text-[var(--is-color-paper-50)]">
              Publish
            </button>
          ) : null}
        </div>
      </div>

      {notice && <p className="mt-4 rounded-[8px] bg-[#e3f2e9] px-3 py-2 text-sm text-[var(--is-color-semantic-success)]" role="status">{notice}</p>}

      {/* Paid but unpublished recovery (FR-PAY-006) */}
      {inv.hasPaidOrder && inv.status !== "published" && details.entitlementActive && (
        <div className="mt-4 rounded-[10px] bg-[#f7edd6] p-4 text-sm">
          <p className="font-medium">Payment verified — finish publishing</p>
          <p className="mt-1 text-[var(--is-color-ink-700)]">Your purchase is safe. Publishing again requires no new payment.</p>
          <button onClick={() => act(() => api.publish(id), "Invitation published.")} className="mt-2 rounded-[8px] bg-[var(--is-color-terracotta-600)] px-3 py-1.5 text-sm font-medium text-[var(--is-color-paper-50)]">
            Finish publishing
          </button>
        </div>
      )}

      {inv.slug && inv.status === "published" && (
        <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
          <h2 className="font-display text-lg">Share</h2>
          <p className="mt-2 break-all rounded-[8px] bg-[var(--is-color-paper-100)] p-3 font-mono text-xs">{publicUrl}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              onClick={() => navigator.clipboard?.writeText(publicUrl).then(() => setNotice("Link copied."))}
              className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]"
            >
              Copy link
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`You're invited! ${inv.title} — ${publicUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-[8px] bg-[var(--is-color-leaf-700)] px-3 py-1.5 text-sm font-medium text-white"
            >
              Share on WhatsApp
            </a>
          </div>
          <p className="mt-2 text-xs text-[var(--is-color-ink-600)]">
            Edits after publishing keep this same link — guests never need a new one.
          </p>
        </section>
      )}

      {/* Headcounts — no pending metric (C4/C5) */}
      <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg">Guest responses</h2>
          <a href={api.responsesCsvUrl(id)} className="rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3 py-1.5 text-sm font-medium hover:bg-[var(--is-color-paper-200)]">
            Export CSV
          </a>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
            <p className="text-xs text-[var(--is-color-ink-600)]">Responses</p>
            <p className="font-display text-2xl">{responses.submissionCount}</p>
          </div>
          <div className="rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
            <p className="text-xs text-[var(--is-color-ink-600)]">People</p>
            <p className="font-display text-2xl">{responses.totalAttendees}</p>
          </div>
          {responses.ceremonies.map((c) => (
            <div key={c.id} className="rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
              <p className="truncate text-xs text-[var(--is-color-ink-600)]">{c.name}</p>
              <p className="font-display text-2xl">{responses.perCeremony[c.id] ?? 0}</p>
            </div>
          ))}
        </div>

        {responses.submissions.length === 0 ? (
          <p className="mt-4 text-sm text-[var(--is-color-ink-600)]">No responses yet — share your invitation to start collecting.</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {responses.submissions.map((s) => (
              <li key={s.id} className="rounded-[10px] border border-[var(--is-color-ink-800)]/10 p-3 text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">
                    {s.representativeName || "Individual guest"}
                    {s.mode === "family" && <span className="ml-2 text-xs text-[var(--is-color-ink-600)]">family · {s.attendeeCount} people</span>}
                  </span>
                  <span className="text-xs text-[var(--is-color-ink-600)]">{new Date(s.submittedAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-1 text-xs text-[var(--is-color-ink-700)]">
                  {s.attendance.map((a) => {
                    const cer = responses.ceremonies.find((c) => c.id === a.ceremonyId);
                    return `${cer?.name ?? a.ceremonyId}: ${a.count}`;
                  }).join(" · ")}
                </p>
                {s.message && <p className="mt-1 text-xs italic text-[var(--is-color-ink-600)]">“{s.message}”</p>}
                {s.possibleDuplicate && (
                  <p className="mt-1 text-xs text-[var(--is-color-semantic-warning)]">
                    ⚠ Possible duplicate (same family name) — please verify. This is a best-effort hint, not a rejection.
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Orders & invoices */}
      {details.orders.length > 0 && (
        <section className="mt-6 rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5">
          <h2 className="font-display text-lg">Orders</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {details.orders.map((o) => (
              <li key={o.reference} className="flex items-center justify-between">
                <span className="font-mono text-xs">{o.reference}</span>
                <span className="capitalize">{o.status}</span>
                <span>₹{(o.amountPaise / 100).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          {details.invoices.length > 0 && (
            <p className="mt-3 text-xs text-[var(--is-color-ink-600)]">
              Test invoices: {details.invoices.map((i) => `${i.reference} (v${i.version}, ${i.status})`).join(", ")} — download from{" "}
              <Link href="/dashboard/orders" className="underline">Orders</Link>.
            </p>
          )}
        </section>
      )}
    </main>
  );
}
