"use client";

import { useState } from "react";
import type { RsvpBody, RsvpSubmissionPublic } from "@/lib/api";

export interface RsvpCeremonyMeta {
  id: string;
  name: { en: string; ta: string };
  date: string;
  startTime: string;
}

export interface RsvpFormContext {
  title: string;
  ceremonies: RsvpCeremonyMeta[];
  wishesEnabled: boolean;
  initial?: Partial<RsvpBody> & { attendeeCount: number };
  submitLabel?: string;
}

/**
 * Family RSVP form (FR-RSVP-001..012) — shared by first submission and token edit.
 * Per-ceremony attendance counts, ≤12 attendees, no account, privacy-minimal.
 */
export function RsvpForm({
  context,
  onSubmit,
}: {
  context: RsvpFormContext;
  onSubmit: (body: RsvpBody) => Promise<RsvpSubmissionPublic>;
}) {
  const { ceremonies } = context;
  const sorted = [...ceremonies].sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  const [mode, setMode] = useState<"individual" | "family">(context.initial?.mode === "family" ? "family" : "individual");
  const [representative, setRepresentative] = useState(context.initial?.representativeName ?? "");
  const [attendeeCount, setAttendeeCount] = useState(context.initial?.attendeeCount ?? 1);
  const [memberNames, setMemberNames] = useState<string[]>(context.initial?.memberNames ?? []);
  const [counts, setCounts] = useState<Record<string, number>>(() => {
    const initialAttendance = context.initial?.attendance ?? [];
    return Object.fromEntries(
      sorted.map((c) => [c.id, initialAttendance.find((a) => a.ceremonyId === c.id)?.count ?? 0]),
    );
  });
  const [message, setMessage] = useState(context.initial?.message ?? "");
  const [mealPreference, setMealPreference] = useState<NonNullable<RsvpBody["mealPreference"]>>(
    context.initial?.mealPreference ?? "no-preference",
  );
  const [accommodationNeeded, setAccommodationNeeded] = useState(Boolean(context.initial?.accommodationNeeded));
  const [transportNeeded, setTransportNeeded] = useState(Boolean(context.initial?.transportNeeded));
  const [logisticsNotes, setLogisticsNotes] = useState(context.initial?.logisticsNotes ?? "");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const attendingAll = sorted.length > 0 && sorted.every((c) => (counts[c.id] ?? 0) === attendeeCount);

  function setAll(v: number) {
    setCounts(Object.fromEntries(sorted.map((c) => [c.id, v])));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "family" && representative.trim().length < 2) {
      setError("Who is responding for the family?");
      return;
    }
    if (attendeeCount < 1 || attendeeCount > 12) {
      setError("Families are limited to 12 attendees");
      return;
    }
    const attendance = sorted
      .map((c) => ({ ceremonyId: c.id, count: Math.min(counts[c.id] ?? 0, attendeeCount) }))
      .filter((a) => a.count > 0);
    if (attendance.length === 0) {
      setError("Choose at least one ceremony");
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit({
        mode,
        representativeName: mode === "family" ? representative : "",
        memberNames: memberNames.filter((n) => n.trim()),
        attendeeCount,
        attendance,
        message: message.slice(0, 500),
        mealPreference,
        accommodationNeeded,
        transportNeeded,
        logisticsNotes: logisticsNotes.slice(0, 200),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Response type">
        {(["individual", "family"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            onClick={() => {
              setMode(m);
              if (m === "individual") setAttendeeCount(1);
            }}
            className={`min-h-11 rounded-[10px] border px-4 py-2.5 text-sm font-medium ${
              mode === m
                ? "border-[var(--is-color-terracotta-600)] bg-[#fdf3ee] text-[var(--is-color-terracotta-600)]"
                : "border-[var(--is-color-ink-800)]/20"
            }`}
          >
            {m === "individual" ? "Just me" : "My family"}
          </button>
        ))}
      </div>

      {mode === "family" && (
        <>
          <div>
            <label htmlFor="rep" className="text-sm font-medium">Family representative *</label>
            <input
              id="rep"
              value={representative}
              onChange={(e) => setRepresentative(e.target.value)}
              maxLength={80}
              className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3"
              placeholder="Who is responding?"
            />
          </div>
          <div>
            <label htmlFor="count" className="text-sm font-medium">Total attendees (including yourself) *</label>
            <input
              id="count"
              type="number"
              min={1}
              max={12}
              value={attendeeCount}
              onChange={(e) => {
                const v = Math.max(1, Math.min(12, Number(e.target.value) || 1));
                setAttendeeCount(v);
                setCounts((prev) => Object.fromEntries(Object.entries(prev).map(([k, c]) => [k, Math.min(c, v)])));
              }}
              className="mt-1.5 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3"
            />
            <p className="mt-1 text-xs text-[var(--is-color-ink-600)]">Up to 12 per family.</p>
          </div>
          <details className="text-sm">
            <summary className="cursor-pointer font-medium text-[var(--is-color-ink-700)]">Add member names (optional)</summary>
            <div className="mt-2 space-y-2">
              {Array.from({ length: Math.min(attendeeCount - 1, 11) }).map((_, i) => (
                <input
                  key={i}
                  value={memberNames[i] ?? ""}
                  onChange={(e) => {
                    const next = [...memberNames];
                    next[i] = e.target.value;
                    setMemberNames(next);
                  }}
                  maxLength={80}
                  placeholder={`Member ${i + 2}`}
                  className="min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3"
                />
              ))}
            </div>
          </details>
        </>
      )}

      <fieldset>
        <legend className="text-sm font-medium">Who is coming to each ceremony? *</legend>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-xs text-[var(--is-color-ink-600)]">
            {attendingAll ? "Everyone attending everything ✓" : "Set counts per ceremony"}
          </p>
          <button type="button" onClick={() => setAll(attendingAll ? 0 : attendeeCount)} className="text-xs font-medium text-[var(--is-color-terracotta-600)] underline-offset-4 hover:underline">
            {attendingAll ? "Clear all" : "Attending all"}
          </button>
        </div>
        <ul className="mt-3 space-y-2">
          {sorted.map((cer) => (
            <li key={cer.id} className="flex items-center justify-between gap-3 rounded-[10px] border border-[var(--is-color-ink-800)]/12 bg-white p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{cer.name.en || cer.name.ta || "Ceremony"}</p>
                <p className="truncate text-xs text-[var(--is-color-ink-600)]">
                  {cer.date}
                  {cer.startTime ? ` · ${cer.startTime}` : ""}
                </p>
              </div>
              <input
                type="number"
                min={0}
                max={attendeeCount}
                value={counts[cer.id] ?? 0}
                onChange={(e) =>
                  setCounts((prev) => ({
                    ...prev,
                    [cer.id]: Math.max(0, Math.min(attendeeCount, Number(e.target.value) || 0)),
                  }))
                }
                aria-label={`Attendees for ${cer.name.en || cer.name.ta || "ceremony"}`}
                className="w-16 rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-2 py-1.5 text-center"
              />
            </li>
          ))}
        </ul>
      </fieldset>

      <details className="rounded-[10px] border border-[var(--is-color-ink-800)]/15 bg-white/80 p-3.5 text-sm">
        <summary className="cursor-pointer font-medium text-[var(--is-color-ink-800)]">
          Meal, stay &amp; travel preferences (optional)
        </summary>
        <div className="mt-3 space-y-3">
          <div>
            <label htmlFor="meal-pref" className="text-xs font-medium text-[var(--is-color-ink-700)]">
              Meal preference
            </label>
            <select
              id="meal-pref"
              value={mealPreference}
              onChange={(e) => setMealPreference(e.target.value as NonNullable<RsvpBody["mealPreference"]>)}
              className="mt-1 min-h-10 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3 text-sm"
            >
              <option value="no-preference">No preference</option>
              <option value="vegetarian">Pure vegetarian</option>
              <option value="jain">Jain</option>
              <option value="vegan">Vegan</option>
              <option value="non-veg">Non-vegetarian</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-xs text-[var(--is-color-ink-800)]">
              <input
                type="checkbox"
                checked={accommodationNeeded}
                onChange={(e) => setAccommodationNeeded(e.target.checked)}
                className="h-4 w-4 accent-[var(--is-color-terracotta-600)]"
              />
              Need stay / room help
            </label>
            <label className="flex items-center gap-2 text-xs text-[var(--is-color-ink-800)]">
              <input
                type="checkbox"
                checked={transportNeeded}
                onChange={(e) => setTransportNeeded(e.target.checked)}
                className="h-4 w-4 accent-[var(--is-color-terracotta-600)]"
              />
              Need pickup / shuttle
            </label>
          </div>
          <div>
            <label htmlFor="logistics-notes" className="text-xs font-medium text-[var(--is-color-ink-700)]">
              Arrival / dietary note
            </label>
            <input
              id="logistics-notes"
              value={logisticsNotes}
              onChange={(e) => setLogisticsNotes(e.target.value.slice(0, 200))}
              maxLength={200}
              placeholder="e.g. Arriving morning train, nut allergy"
              className="mt-1 min-h-10 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/20 bg-white px-3 text-sm"
            />
          </div>
        </div>
      </details>

      {context.wishesEnabled && (
        <div>
          <label htmlFor="wish" className="text-sm font-medium">A wish for the host (optional)</label>
          <textarea
            id="wish"
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, 500))}
            maxLength={500}
            rows={3}
            className="mt-1.5 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3 py-2"
            placeholder="Your blessings…"
          />
        </div>
      )}

      {error && <p role="alert" className="text-sm text-[var(--is-color-semantic-danger)]">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="min-h-12 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] font-medium text-[var(--is-color-paper-50)] hover:bg-[var(--is-color-terracotta-500)] disabled:opacity-50"
      >
        {submitting ? "Sending…" : (context.submitLabel ?? "Send response")}
      </button>
      <p className="text-center text-xs text-[var(--is-color-ink-600)]">
        Shared with the host only, for event planning. Deleted 90 days after the event.
      </p>
    </form>
  );
}
