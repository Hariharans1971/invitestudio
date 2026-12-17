"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { api, type RsvpBody, type RsvpTokenContext } from "@/lib/api";
import { RsvpForm } from "@/components/rsvp/RsvpForm";

/** Edit one's own RSVP via response token (FR-RSVP-004/007). Token = credential for one submission. */
export default function RsvpEditPage() {
  const params = useParams<{ token: string }>();
  const token = params.token;

  const [submission, setSubmission] = useState<Awaited<ReturnType<typeof api.getRsvp>>["submission"] | null>(null);
  const [context, setContext] = useState<RsvpTokenContext | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.getRsvp(token);
        setSubmission(res.submission);
        setContext(res.context ?? null);
      } catch {
        setError("This response link is no longer valid");
      }
    })();
  }, [token]);

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <h1 className="font-display text-2xl">{error}</h1>
        <p className="mt-2 text-[var(--is-color-ink-600)]">Ask the host for a fresh invitation link if you need to respond again.</p>
      </main>
    );
  }

  if (!submission || !context) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--is-color-terracotta-600)] border-t-transparent" />
      </div>
    );
  }

  const deadlinePassed = new Date(context.rsvpDeadline).getTime() < Date.now();

  if (saved) {
    return (
      <main className="mx-auto max-w-md px-5 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e3f2e9] text-3xl text-[var(--is-color-semantic-success)]">✓</div>
        <h1 className="font-display mt-6 text-2xl">Response updated</h1>
        <p className="mt-2 text-[var(--is-color-ink-700)]">The host sees your latest details. This link still works until the RSVP deadline.</p>
      </main>
    );
  }

  if (deadlinePassed) {
    return (
      <main className="mx-auto max-w-md px-5 py-16 text-center">
        <h1 className="font-display text-2xl">RSVPs are closed</h1>
        <p className="mt-2 text-[var(--is-color-ink-700)]">
          The deadline for this event has passed. Your earlier response is still with the host.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-md px-5 py-10">
      <p className="text-xs tracking-[0.2em] text-[var(--is-color-ink-600)] uppercase">{context.title}</p>
      <h1 className="font-display mt-2 text-3xl">Edit your response</h1>
      <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
        You responded {submission.mode === "family" ? `for ${submission.representativeName || "your family"}` : "as an individual"} —{" "}
        {submission.attendeeCount} attendee{submission.attendeeCount === 1 ? "" : "s"}.
      </p>
      <div className="mt-8">
        <RsvpForm
          context={{
            title: context.title,
            ceremonies: context.ceremonies,
            wishesEnabled: true,
            submitLabel: "Save changes",
            initial: {
              mode: submission.mode as "individual" | "family",
              representativeName: submission.representativeName,
              memberNames: submission.memberNames,
              attendeeCount: submission.attendeeCount,
              attendance: submission.attendance,
              message: submission.message,
              mealPreference: (submission.mealPreference as RsvpBody["mealPreference"]) ?? "no-preference",
              accommodationNeeded: submission.accommodationNeeded ?? false,
              transportNeeded: submission.transportNeeded ?? false,
              logisticsNotes: submission.logisticsNotes ?? "",
            },
          }}
          onSubmit={async (body: RsvpBody) => {
            const res = await api.editRsvp(token, body);
            setSaved(true);
            return res.submission;
          }}
        />
      </div>
      {context.slug && (
        <p className="mt-6 text-center text-xs">
          <Link href={`/i/${context.slug}`} className="underline">View the invitation</Link>
        </p>
      )}
    </main>
  );
}
