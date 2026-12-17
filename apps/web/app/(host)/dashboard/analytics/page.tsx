"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, type InvitationSummary } from "@/lib/api";

type Responses = Awaited<ReturnType<typeof api.responses>>;

interface Row {
  invitation: InvitationSummary;
  responses: Responses;
}

export default function RsvpAnalyticsPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { invitations } = await api.listInvitations();
        const loaded = await Promise.all(
          invitations.map(async (inv) => ({
            invitation: inv,
            responses: await api.responses(inv.id),
          })),
        );
        if (!cancelled) setRows(loaded);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load analytics");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const totalSubmissions = (rows ?? []).reduce((sum, r) => sum + r.responses.submissionCount, 0);
  const totalAttendees = (rows ?? []).reduce((sum, r) => sum + r.responses.totalAttendees, 0);

  return (
    <main className="pb-12">
      <p className="eyebrow">Host workspace</p>
      <h1 className="font-display mt-1 text-3xl tracking-tight">RSVP analytics</h1>
      <p className="mt-1 text-sm text-[var(--is-color-ink-600)]">
        Confirmed household and ceremony headcounts from live responses.
      </p>

      {error && <p className="mt-4 text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
      {!error && rows === null && <p className="mt-6 text-sm text-[var(--is-color-ink-600)]">Loading…</p>}

      {rows && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
              <p className="text-xs text-[var(--is-color-ink-600)]">Invitations tracked</p>
              <p className="font-display mt-1 text-2xl">{rows.length}</p>
            </div>
            <div className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
              <p className="text-xs text-[var(--is-color-ink-600)]">Total responses</p>
              <p className="font-display mt-1 text-2xl">{totalSubmissions}</p>
            </div>
            <div className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
              <p className="text-xs text-[var(--is-color-ink-600)]">Total confirmed people</p>
              <p className="font-display mt-1 text-2xl">{totalAttendees}</p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {rows.map(({ invitation, responses }) => (
              <section
                key={invitation.id}
                className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl">
                      {invitation.title || "(untitled invitation)"}
                    </h2>
                    <p className="text-xs text-[var(--is-color-ink-600)] capitalize">
                      {invitation.category} · {invitation.status} · {responses.submissionCount} responses ·{" "}
                      {responses.totalAttendees} people
                    </p>
                  </div>
                  <Link
                    href={`/dashboard/invitations/${invitation.id}`}
                    className="text-sm font-medium text-[var(--is-color-terracotta-600)] hover:underline"
                  >
                    View details →
                  </Link>
                </div>
                {responses.ceremonies.length > 0 && (
                  <div className="mt-4 grid gap-2 sm:grid-cols-3">
                    {responses.ceremonies.map((c) => (
                      <div key={c.id} className="rounded-[10px] bg-[var(--is-color-paper-100)] p-3">
                        <p className="truncate text-xs text-[var(--is-color-ink-600)]">{c.name}</p>
                        <p className="font-display text-xl">{responses.perCeremony[c.id] ?? 0} attending</p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
