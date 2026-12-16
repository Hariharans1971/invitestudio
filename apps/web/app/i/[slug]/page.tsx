"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, type GuestInvitation } from "@/lib/api";

/**
 * Guest invitation — lightweight, accessible, mobile-first (NFR-PERF-001).
 * No heavy 3D libraries; opening animation is CSS with reduced-motion fallback.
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
      if (res.invitation.content.languages.includes("ta")) setLang("ta");
    } catch (err) {
      const status = err && typeof err === "object" && "status" in err ? (err as { status: number }).status : 0;
      if (status === 401) setStatus("password");
      else if (status === 410) setStatus("inactive");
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
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--is-color-terracotta-600)] border-t-transparent" aria-label="Loading invitation" />
      </div>
    );
  }

  if (status === "password") {
    return (
      <div className="flex min-h-screen items-center justify-center px-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(password);
          }}
          className="w-full max-w-sm rounded-[14px] bg-white p-6 shadow-sm"
        >
          <h1 className="font-display text-xl">This invitation is protected</h1>
          <p className="mt-1 text-sm text-[var(--is-color-ink-600)]">Enter the password your host shared.</p>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-4 min-h-11 w-full rounded-[8px] border border-[var(--is-color-ink-800)]/25 px-3"
            autoFocus
          />
          {pwError && <p className="mt-2 text-sm text-[var(--is-color-semantic-danger)]">{pwError}</p>}
          <button className="mt-4 min-h-11 w-full rounded-[8px] bg-[var(--is-color-terracotta-600)] font-medium text-white">Open</button>
        </form>
      </div>
    );
  }

  if (status === "inactive" || status === "notfound") {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-5 text-center">
        <p className="font-display text-2xl">InviteStudio</p>
        <h1 className="font-display mt-4 text-3xl">
          {status === "inactive" ? "This invitation is no longer active" : "Invitation not found"}
        </h1>
        <p className="mt-2 max-w-sm text-[var(--is-color-ink-600)]">
          {status === "inactive"
            ? "The host may have unpublished it, or the event has ended. If you believe this is a mistake, contact the host."
            : "Check the link, or ask your host to share it again."}
        </p>
      </div>
    );
  }

  if (!data || !content) return null;

  const bg = palette?.bg ?? "#fdfbf6";
  const fg = palette?.fg ?? "#1f1a14";
  const accent = palette?.accent ?? "#b4451f";
  const hero = content.photos.find((p) => p.role === "hero") ?? content.photos[0];
  const ceremonies = [...content.ceremonies].sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  const pick = (t: { en: string; ta: string }) => (lang === "ta" ? t.ta || t.en : t.en || t.ta);
  const bilingual = content.languages.length > 1;

  return (
    <div className="min-h-screen" style={{ background: bg, color: fg }}>
      {/* Guest controls */}
      <div className="mx-auto flex max-w-xl items-center justify-between px-5 pt-4">
        <div className="flex gap-1 rounded-full border p-0.5 text-xs" style={{ borderColor: `${fg}33` }}>
          {bilingual &&
            content.languages.map((l) => (
              <button
                key={l}
                onClick={() => setLang(l)}
                aria-pressed={lang === l}
                className={`rounded-full px-3 py-1 ${lang === l ? "" : "opacity-60"}`}
                style={lang === l ? { background: accent, color: bg } : undefined}
              >
                {l === "en" ? "English" : "தமிழ்"}
              </button>
            ))}
        </div>
        <button
          onClick={() => setTextFirst((v) => !v)}
          aria-pressed={textFirst}
          className="rounded-full border px-3 py-1 text-xs"
          style={{ borderColor: `${fg}33` }}
        >
          {textFirst ? "Show design" : "Simple text"}
        </button>
      </div>

      {!opened && !textFirst ? (
        /* Opening moment — skippable, CSS only, reduced-motion safe */
        <button
          onClick={() => setOpened(true)}
          className="flex min-h-[80vh] w-full flex-col items-center justify-center gap-4"
          aria-label="Open the invitation"
        >
          <span
            className="flex h-20 w-20 items-center justify-center rounded-full text-3xl transition-transform duration-500 hover:scale-105"
            style={{ background: accent, color: bg }}
          >
            ✉
          </span>
          <span className="text-sm opacity-70">Tap to open</span>
        </button>
      ) : (
        <main className="mx-auto max-w-xl px-5 py-8">
          {/* Hero */}
          <header className="text-center">
            {hero && !textFirst && (
              <img
                src={`/api/media/${hero.storageKey}`}
                alt=""
                className="mx-auto mb-6 h-36 w-36 rounded-full object-cover"
                style={{ border: `2px solid ${accent}` }}
              />
            )}
            <p className="text-[0.7rem] tracking-[0.3em] uppercase opacity-70">
              {lang === "ta" ? "அழைப்பு" : "You are invited"}
            </p>
            <h1 className="font-display mt-3 text-3xl leading-snug sm:text-4xl" style={{ color: textFirst ? fg : accent }}>
              {pick(content.names)}
            </h1>
            {content.familyLines.map((line, i) => (
              <p key={i} className="mt-1.5 text-sm opacity-85">{pick(line)}</p>
            ))}
            <div className="mx-auto my-6 h-px w-20" style={{ background: accent, opacity: 0.5 }} />
          </header>

          {/* Schedule */}
          <section aria-label="Event schedule" className="space-y-4">
            {ceremonies.map((cer) => {
              const venue = content.venues.find((v) => v.id === cer.venueId);
              return (
                <article key={cer.id} className="rounded-[12px] p-5" style={{ background: `${fg}0a` }}>
                  <h2 className="font-display text-xl" style={{ color: textFirst ? fg : accent }}>
                    {pick(cer.name)}
                  </h2>
                  <p className="mt-2 text-sm">
                    <time dateTime={cer.date}>{formatDate(cer.date, lang)}</time>
                    {" · "}
                    {cer.startTime}
                    {cer.endsNextDay ? " (ends next day)" : ` – ${cer.endTime}`} IST
                  </p>
                  {venue && (
                    <div className="mt-3">
                      <p className="text-sm font-medium">{pick(venue.name)}</p>
                      <p className="text-sm opacity-80">{venue.address}</p>
                      {venue.mapLink && (
                        <a
                          href={venue.mapLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-2 inline-block rounded-full px-4 py-2 text-sm font-medium"
                          style={{ background: accent, color: bg }}
                        >
                          Open in Maps ↗
                        </a>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </section>

          {/* Countdown */}
          {ceremonies[0] && <Countdown date={`${ceremonies[0].date}T${ceremonies[0].startTime || "00:00"}:00+05:30`} />}

          {/* RSVP */}
          <section className="mt-10 text-center">
            <Link
              href={`/i/${slug}/rsvp`}
              className="inline-block min-h-12 rounded-full px-10 py-3.5 text-base font-medium shadow-sm"
              style={{ background: accent, color: bg }}
            >
              {lang === "ta" ? "பதில் அளி" : "RSVP"}
            </Link>
            <p className="mt-3 text-xs opacity-70">
              {lang === "ta" ? "கணக்கு தேவையில்லை — விருந்தினர் விவரங்கள் மட்டும் போதும்" : "No account needed — just your name and who's coming."}
            </p>
          </section>

          <footer className="mt-12 border-t pt-4 text-center text-[0.65rem] opacity-50" style={{ borderColor: `${fg}22` }}>
            Made with InviteStudio
          </footer>
        </main>
      )}
    </div>
  );
}

function formatDate(iso: string, lang: "en" | "ta"): string {
  if (!iso) return "Date TBA";
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString(lang === "ta" ? "ta-IN" : "en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function Countdown({ date }: { date: string }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(t);
  }, []);
  const target = new Date(date).getTime();
  if (Number.isNaN(target)) return null;
  const days = Math.ceil((target - now) / 86_400_000);
  if (days < 0) return null;
  return (
    <p className="mt-8 text-center text-sm opacity-80" aria-live="polite">
      {days === 0 ? "It's today!" : `${days} day${days === 1 ? "" : "s"} to go`}
    </p>
  );
}
