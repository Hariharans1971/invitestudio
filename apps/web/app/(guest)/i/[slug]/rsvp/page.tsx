"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";
import { api, type GuestInvitation, type RsvpSubmissionPublic } from "@/lib/api";
import { RsvpForm } from "@/components/rsvp/RsvpForm";
import { CardCorners, WaxSeal } from "@/components/card/CardOrnament";

export default function RsvpPage() {
  return (
    <Suspense>
      <RsvpPageInner />
    </Suspense>
  );
}

function RsvpPageInner() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const [data, setData] = useState<GuestInvitation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [password, setPassword] = useState<string | undefined>();
  const [needPassword, setNeedPassword] = useState(false);
  const [submission, setSubmission] = useState<RsvpSubmissionPublic | null>(null);
  const [passQrUrl, setPassQrUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!submission || typeof window === "undefined") return;
    const passUrl = `${window.location.origin}/r/${submission.token}`;
    QRCode.toDataURL(passUrl, { width: 220, margin: 2, color: { dark: "#1f1a14", light: "#fdfbf6" } })
      .then(setPassQrUrl)
      .catch(() => setPassQrUrl(null));
  }, [submission]);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function load(pw?: string) {
    try {
      const res = await api.guestInvitation(slug, pw);
      setData(res.invitation);
      setNeedPassword(false);
    } catch (err) {
      const status = err && typeof err === "object" && "status" in err ? (err as { status: number }).status : 0;
      if (status === 401 && !pw) {
        setNeedPassword(true);
      } else {
        setError(err instanceof Error ? err.message : "Could not load this invitation");
      }
    }
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <h1 className="font-display text-2xl">This invitation is not available</h1>
        <p className="mt-2 text-[var(--is-color-ink-600)]">{error}</p>
      </main>
    );
  }

  if (needPassword) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(password);
          }}
          className="w-full max-w-sm rounded-[14px] bg-white p-6 shadow-sm"
        >
          <h1 className="font-display text-xl">Password required</h1>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-4 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3"
            autoFocus
          />
          <button className="mt-4 min-h-11 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] font-medium text-white">Continue</button>
        </form>
      </main>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--is-color-terracotta-600)] border-t-transparent" />
      </div>
    );
  }

  if (submission) {
    return (
      <main className="mx-auto max-w-md px-5 py-14">
        <div className="story-paper relative p-8 text-center">
          <CardCorners layout="ceremonial" color="var(--is-color-gold-500)" />
          <div className="flex justify-center">
            <WaxSeal label="✓" bg="var(--is-color-semantic-success)" fg="#fdfbf6" size="lg" />
          </div>
          <h1 className="font-display mt-6 text-3xl">Thank you — your response is in</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
            {submission.mode === "family"
              ? `${submission.representativeName} + ${submission.attendeeCount - 1} more`
              : "Your"}{" "}
            {submission.attendeeCount === 1 ? "attendance" : `${submission.attendeeCount} attendees`} confirmed for the selected ceremonies.
          </p>
          <div className="mt-6 rounded-[12px] border border-[var(--is-color-ink-800)]/10 bg-[var(--is-color-paper-100)] p-4 text-left text-sm">
            <p className="font-medium">Need to make a change?</p>
            <p className="mt-1 text-xs text-[var(--is-color-ink-700)]">
              Keep this link private — it is the only way to edit <em>your</em> response:
            </p>
            <code className="mt-2 block break-all rounded-[6px] bg-white p-2.5 text-xs">{`${typeof window !== "undefined" ? window.location.origin : ""}/r/${submission.token}`}</code>
          </div>
          {passQrUrl && (
            <div className="mt-4 rounded-[12px] border border-[var(--is-color-ink-800)]/10 bg-white p-4 text-center">
              <p className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Guest Entry Pass · {submission.attendeeCount} {submission.attendeeCount === 1 ? "Guest" : "Guests"}
              </p>
              <img
                src={passQrUrl}
                alt="Guest RSVP check-in QR pass"
                className="mx-auto mt-2 h-32 w-32 rounded-[8px] border border-[var(--is-color-ink-800)]/10"
              />
              <a
                href={passQrUrl}
                download={`rsvp-pass-${submission.token.slice(0, 8)}.png`}
                className="mt-2 inline-block text-xs font-medium text-[var(--is-color-terracotta-600)] underline underline-offset-4"
              >
                Download entry pass PNG
              </a>
            </div>
          )}
          <Link href={`/i/${slug}`} className="atelier-link mt-6 inline-block">
            ← Back to the invitation
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-lg px-5 py-10 sm:py-14">
      <Link href={`/i/${slug}`} className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase hover:text-[var(--is-color-terracotta-600)]">
        ← Back to invitation
      </Link>
      <div className="story-paper relative mt-4 p-6 sm:p-8">
        <CardCorners layout="editorial" color="var(--is-color-gold-500)" />
        <p className="eyebrow">{data.title}</p>
        <h1 className="font-display mt-2 text-3xl">Your response</h1>
        <p className="mt-2 text-sm text-[var(--is-color-ink-700)]">
          No account needed. Only what the host needs for seating and catering.
        </p>
        <div className="mt-7">
          <RsvpForm
            context={{
              title: data.title,
              ceremonies: data.content.ceremonies.map((c) => ({
                id: c.id,
                name: c.name,
                date: c.date,
                startTime: c.startTime,
              })),
              wishesEnabled: data.content.wishesEnabled,
            }}
            onSubmit={async (body) => {
              const res = await api.submitRsvp(slug, { ...body, password });
              setSubmission(res.submission);
              return res.submission;
            }}
          />
        </div>
      </div>
    </main>
  );
}
