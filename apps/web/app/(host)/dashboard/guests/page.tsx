"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { api, type InvitationSummary } from "@/lib/api";

type Responses = Awaited<ReturnType<typeof api.responses>>;

export default function GuestManagementPage() {
  const [invitations, setInvitations] = useState<InvitationSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [responses, setResponses] = useState<Responses | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listInvitations()
      .then((r) => {
        setInvitations(r.invitations);
        const firstPub = r.invitations.find((i) => i.status === "published") ?? r.invitations[0];
        if (firstPub) setSelectedId(firstPub.id);
        setLoading(false);
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Failed to load invitations");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    if (!selectedId) return;
    setResponses(null);
    api
      .responses(selectedId)
      .then(setResponses)
      .catch((e) => setError(e instanceof Error ? e.message : "Failed to load responses"));
  }, [selectedId]);

  const filteredSubmissions = useMemo(() => {
    if (!responses) return [];
    const q = query.trim().toLowerCase();
    if (!q) return responses.submissions;
    return responses.submissions.filter(
      (s) =>
        s.representativeName.toLowerCase().includes(q) ||
        s.message.toLowerCase().includes(q) ||
        s.mode.toLowerCase().includes(q),
    );
  }, [responses, query]);

  return (
    <main className="pb-12">
      <p className="eyebrow">Host workspace</p>
      <h1 className="font-display mt-1 text-3xl tracking-tight">Guest management</h1>
      <p className="mt-1 text-sm text-[var(--is-color-ink-600)]">
        Inspect household responses and export attendance lists. Only guests who have responded are tracked.
      </p>

      {error && <p className="mt-4 text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}
      {loading && <p className="mt-6 text-sm text-[var(--is-color-ink-600)]">Loading…</p>}

      {!loading && invitations.length === 0 && (
        <div className="mt-8 rounded-[14px] border border-dashed border-[var(--is-color-ink-800)]/25 bg-white p-10 text-center">
          <p className="font-display text-xl">No invitations yet</p>
          <Link href="/create" className="mt-3 inline-block text-sm font-medium text-[var(--is-color-terracotta-600)] underline">
            Create an invitation first →
          </Link>
        </div>
      )}

      {invitations.length > 0 && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <label className="text-sm">
              <span className="sr-only">Select invitation</span>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3 py-2 text-sm"
              >
                {invitations.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.title || "(untitled)"} ({inv.status})
                  </option>
                ))}
              </select>
            </label>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search responded guests…"
              aria-label="Search responded guests"
              className="min-w-[220px] flex-1 rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3 py-2 text-sm"
            />
            {selectedId && (
              <a
                href={api.responsesCsvUrl(selectedId)}
                className="rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3.5 py-2 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
              >
                Export CSV
              </a>
            )}
          </div>

          {responses && (
            <div className="mt-6 space-y-3">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-3.5">
                  <p className="text-xs text-[var(--is-color-ink-600)]">Responses</p>
                  <p className="font-display text-2xl">{responses.submissionCount}</p>
                </div>
                <div className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-3.5">
                  <p className="text-xs text-[var(--is-color-ink-600)]">Total people</p>
                  <p className="font-display text-2xl">{responses.totalAttendees}</p>
                </div>
                {responses.ceremonies.map((c) => (
                  <div key={c.id} className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-3.5">
                    <p className="truncate text-xs text-[var(--is-color-ink-600)]">{c.name}</p>
                    <p className="font-display text-2xl">{responses.perCeremony[c.id] ?? 0}</p>
                  </div>
                ))}
              </div>

              {(responses.mealSummary || (responses.accommodationCount ?? 0) > 0 || (responses.transportCount ?? 0) > 0) && (
                <div className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--is-color-ink-600)]">
                    Catering &amp; Logistics Planning
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs">
                    {Object.entries(responses.mealSummary ?? {})
                      .filter(([, count]) => count > 0)
                      .map(([meal, count]) => (
                        <span key={meal} className="rounded-full bg-[var(--is-color-paper-100)] px-3 py-1 font-medium">
                          {meal}: {count}
                        </span>
                      ))}
                    <span className="rounded-full bg-[var(--is-color-paper-100)] px-3 py-1">
                      Stay help: {responses.accommodationCount ?? 0} people
                    </span>
                    <span className="rounded-full bg-[var(--is-color-paper-100)] px-3 py-1">
                      Transport help: {responses.transportCount ?? 0} people
                    </span>
                  </div>
                </div>
              )}

              {filteredSubmissions.length === 0 ? (
                <p className="rounded-[14px] border border-dashed border-[var(--is-color-ink-800)]/20 bg-white p-8 text-center text-sm text-[var(--is-color-ink-600)]">
                  No matching responses yet.
                </p>
              ) : (
                <ul className="space-y-2">
                  {filteredSubmissions.map((s) => (
                    <li key={s.id} className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4 text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium">
                          {s.representativeName || "Individual guest"}{" "}
                          <span className="ml-1 rounded-full bg-[var(--is-color-paper-100)] px-2 py-0.5 text-xs text-[var(--is-color-ink-700)]">
                            {s.mode} · {s.attendeeCount} {s.attendeeCount === 1 ? "person" : "people"}
                          </span>
                        </span>
                        <span className="text-xs text-[var(--is-color-ink-600)]">
                          {new Date(s.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--is-color-ink-700)]">
                        {s.attendance
                          .map((a) => {
                            const cer = responses.ceremonies.find((c) => c.id === a.ceremonyId);
                            return `${cer?.name ?? a.ceremonyId}: ${a.count}`;
                          })
                          .join(" · ")}
                      </p>
                      {s.message && <p className="mt-1 text-xs italic text-[var(--is-color-ink-600)]">“{s.message}”</p>}
                      {(s.mealPreference && s.mealPreference !== "no-preference") || s.accommodationNeeded || s.transportNeeded || s.logisticsNotes ? (
                        <p className="mt-1.5 text-xs text-[var(--is-color-ink-600)]">
                          {[
                            s.mealPreference && s.mealPreference !== "no-preference" ? `Meal: ${s.mealPreference}` : null,
                            s.accommodationNeeded ? "Stay requested" : null,
                            s.transportNeeded ? "Pickup requested" : null,
                            s.logisticsNotes ? s.logisticsNotes : null,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </>
      )}
    </main>
  );
}
