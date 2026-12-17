"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { pickTextColor } from "@/lib/contrast";
import { api, type GuestInvitation } from "@/lib/api";
import { GreetingCard, bestContrastOn } from "@/components/card/GreetingCard";
import { InvitationEnvelope } from "@/components/card/InvitationEnvelope";
import { LiveCountdown } from "@/components/card/LiveCountdown";

/**
 * Guest invitation — lightweight, accessible, mobile-first (NFR-PERF-001).
 * Pure CSS + SVG greeting card & sealed envelope opening; no Three.js or GSAP.
 */
export default function GuestInvitationPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [data, setData] = useState<GuestInvitation | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "password" | "inactive" | "notfound">("loading");
  const [password, setPassword] = useState("");
  const [pwError, setPwError] = useState<string | null>(null);
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [opened, setOpened] = useState(false);
  const [justOpened, setJustOpened] = useState(false);
  const [textFirst, setTextFirst] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) setOpened(true);
  }, []);

  const load = async (pw?: string) => {
    try {
      const res = await api.guestInvitation(slug, pw);
      setData(res.invitation);
      setStatus("ok");
      setPwError(null);
      if (res.invitation.content.languages.includes("ta")) setLang("ta");
    } catch (err) {
      const errStatus = err && typeof err === "object" && "status" in err ? (err as { status: number }).status : 0;
      if (errStatus === 401) {
        if (pw) setPwError("Incorrect password — please check with the host.");
        setStatus("password");
      } else if (errStatus === 410) setStatus("inactive");
      else setStatus("notfound");
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const content = data?.content;
  const template = data?.template;
  const palette = useMemo(
    () => template?.palettes.find((p) => p.id === content?.appearance.paletteId) ?? template?.palettes[0],
    [template, content],
  );

  if (status === "loading") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--is-color-paper-100)]">
        <div
          className="h-9 w-9 animate-spin rounded-full border-2 border-[var(--is-color-maroon-800)] border-t-transparent"
          aria-label="Loading invitation"
        />
      </div>
    );
  }

  if (status === "password") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--is-color-paper-100)] px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(password);
          }}
          className="auth-paper w-full max-w-sm"
        >
          <p className="eyebrow">Private invitation</p>
          <h1 className="font-display mt-2 text-2xl">This invitation is protected</h1>
          <p className="mt-1.5 text-sm text-[var(--is-color-ink-600)]">Enter the password your host shared.</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-label="Invitation password"
            className="mt-4 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 bg-white px-3"
            autoFocus
          />
          {pwError && <p className="mt-2 text-sm text-[var(--is-color-semantic-danger)]">{pwError}</p>}
          <button className="mt-4 min-h-11 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] font-medium text-white hover:bg-[var(--is-color-terracotta-500)]">
            Open invitation
          </button>
        </form>
      </div>
    );
  }

  if (status === "inactive" || status === "notfound") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--is-color-paper-50)] px-5 text-center">
        <p className="font-display text-2xl">
          Invite<span className="text-[var(--is-color-terracotta-600)]">Studio</span>
        </p>
        <h1 className="font-display mt-4 text-3xl">
          {status === "inactive" ? "This invitation is no longer active" : "Invitation not found"}
        </h1>
        <p className="mt-2 max-w-sm text-sm text-[var(--is-color-ink-600)]">
          {status === "inactive"
            ? "The host may have unpublished it, or the event has ended. If you believe this is a mistake, contact the host."
            : "Check the link, or ask your host to share it again."}
        </p>
      </div>
    );
  }

  if (!data || !content) return null;

  const bg = textFirst ? "#fdfbf6" : (palette?.bg ?? "#fdfbf6");
  const fg = textFirst ? "#1f1a14" : (palette?.fg ?? "#1f1a14");
  const accent = textFirst ? "#1f1a14" : (palette?.accent ?? "#b4451f");
  const onAccent = textFirst ? "#fdfbf6" : bestContrastOn(accent, bg, fg);
  const controlFg = pickTextColor(bg, fg, "#fdfbf6");

  const ceremonies = [...content.ceremonies].sort((a, b) =>
    `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`),
  );
  const bilingual = content.languages.length > 1;

  // Gentle ambient outer backdrop around the greeting card
  const outerBackdrop = textFirst
    ? "#fdfbf6"
    : `radial-gradient(circle at 50% 18%, color-mix(in srgb, ${bg} 86%, white) 0%, ${bg} 78%)`;

  return (
    <div className="min-h-screen transition-colors duration-300" style={{ background: outerBackdrop, color: fg }}>
      {/* Guest controls */}
      <div className="mx-auto flex max-w-xl flex-wrap items-center justify-between gap-2 px-5 pt-5">
        <div
          className="flex gap-1 rounded-full border p-0.5 text-xs"
          style={{ borderColor: `${controlFg}33`, background: `${bg}cc` }}
        >
          {bilingual &&
            content.languages.map((l) => (
              <button
                key={l}
                type="button"
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-3 py-1 transition-colors ${lang === l ? "font-medium" : "opacity-80"}`}
                style={lang === l ? { background: accent, color: onAccent } : { color: controlFg }}
              >
                {l === "en" ? "English" : "தமிழ்"}
              </button>
            ))}
        </div>

        <div className="flex items-center gap-2">
          {opened && !textFirst && (
            <button
              type="button"
              onClick={() => setOpened(false)}
              className="rounded-full border px-3 py-1 text-xs transition-opacity hover:opacity-100 opacity-85"
              style={{ borderColor: `${controlFg}33`, color: controlFg }}
            >
              Seal card
            </button>
          )}
          <button
            type="button"
            onClick={() => setTextFirst((v) => !v)}
            aria-pressed={textFirst}
            className="rounded-full border px-3 py-1 text-xs transition-opacity hover:opacity-100 opacity-90"
            style={{ borderColor: `${controlFg}33`, color: controlFg }}
          >
            {textFirst ? "Show design" : "Simple text"}
          </button>
        </div>
      </div>

      {!opened && !textFirst ? (
        <InvitationEnvelope
          content={content}
          template={template ?? null}
          language={lang}
          onOpen={() => {
            setJustOpened(true);
            setOpened(true);
          }}
        />
      ) : (
        <main className="mx-auto max-w-xl px-4 py-6 sm:px-5 sm:py-9">
          <GreetingCard
            content={content}
            template={template ?? null}
            language={lang}
            textFirst={textFirst}
            animateReveal={!textFirst}
            showGate={justOpened && !textFirst}
            headingTag="h1"
            rsvpHref={`/i/${slug}/rsvp`}
            countdownNode={
              ceremonies[0] ? (
                <LiveCountdown
                  targetIso={`${ceremonies[0].date}T${ceremonies[0].startTime || "00:00"}:00+05:30`}
                  accent={textFirst ? fg : pickTextColor(bg, accent, fg)}
                  fg={fg}
                  language={lang}
                />
              ) : null
            }
          />
        </main>
      )}
    </div>
  );
}
