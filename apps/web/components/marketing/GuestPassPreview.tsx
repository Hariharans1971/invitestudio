"use client";

import { useState } from "react";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";

type GuestTab = "envelope" | "card" | "accessible" | "pass";

const TABS: Array<{ id: GuestTab; label: string; caption: string }> = [
  { id: "envelope", label: "Envelope", caption: "Guests tap to open your sealed invitation in any browser." },
  { id: "card", label: "Living Card", caption: "Event timings, Google Maps pin, and one-tap calendar save." },
  { id: "accessible", label: "High Contrast", caption: "Large high-contrast view with audio read-aloud for elders." },
  { id: "pass", label: "QR Pass", caption: "Confirmed household count plus scannable gate check-in QR." },
];

/**
 * Interactive guest mobile showcase without numbered prefixes or decorative clutter.
 */
export function GuestPassPreview() {
  const [tab, setTab] = useState<GuestTab>("envelope");
  const activeMeta = TABS.find((t) => t.id === tab) ?? TABS[0]!;

  return (
    <section
      className="rule bg-[var(--is-color-paper-100)] py-12 sm:py-16"
      aria-label="Interactive guest mobile experience"
    >
      <div className="mx-auto grid max-w-[1360px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_0.95fr] lg:px-8">
        <div>
          <p className="eyebrow">Guest experience</p>
          <h2 className="font-display mt-2 text-3xl font-bold leading-tight tracking-tight text-[var(--is-color-ink-950)] sm:text-4xl">
            From opening the link to gate QR check-in.
          </h2>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-[var(--is-color-ink-700)]">
            No app download. No guest sign-in. Tap through the four steps guests see when they open
            your WhatsApp link.
          </p>

          <div
            className="mt-6 grid grid-cols-2 gap-2.5 sm:max-w-md"
            role="tablist"
            aria-label="Guest mobile preview stages"
          >
            {TABS.map((item) => {
              const selected = item.id === tab;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setTab(item.id)}
                  className={`rounded-[12px] border px-4 py-3 text-left text-sm font-semibold transition-all ${
                    selected
                      ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-terracotta-600)] text-white shadow-sm"
                      : "border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-900)] hover:border-[var(--is-color-terracotta-600)]"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-base font-medium text-[var(--is-color-ink-800)]">
            {activeMeta.caption}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="/studio" className="atelier-button">
              Try free studio →
            </Link>
            <Link href="/how-it-works" className="atelier-link">
              How publishing works
            </Link>
          </div>
        </div>

        <Reveal>
          <div className="mx-auto w-full max-w-[340px] rounded-[34px] border-4 border-[var(--is-color-ink-950)] bg-[var(--is-color-ink-950)] p-2.5 shadow-2xl">
            <div className="mx-auto mb-2 h-1.5 w-14 rounded-full bg-white/25" aria-hidden="true" />
            <div className="relative min-h-[390px] overflow-hidden rounded-[24px] bg-[var(--is-color-paper-0)]">
              {tab === "envelope" && (
                <div className="flex h-[390px] flex-col items-center justify-center bg-[#0c291e] px-6 text-center text-white">
                  <p className="text-xs font-semibold tracking-[0.18em] text-[#e5c158] uppercase">
                    You are invited
                  </p>
                  <div className="my-5 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#e5c158] bg-[#143d2d] font-display text-lg font-bold text-white">
                    M - L
                  </div>
                  <p className="font-display text-2xl font-bold text-white">Maya &amp; Liam</p>
                  <p className="mt-1 text-sm text-[#d6d3cb]">Saturday, 14 Nov 2026</p>
                  <button
                    type="button"
                    onClick={() => setTab("card")}
                    className="mt-6 rounded-full bg-[#0f5132] px-5 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-105"
                  >
                    Open invitation →
                  </button>
                </div>
              )}

              {tab === "card" && (
                <div className="flex h-[390px] flex-col justify-between p-6 text-center">
                  <div>
                    <p className="eyebrow">Ceremony &amp; Reception</p>
                    <h3 className="font-display mt-2 text-2xl font-bold text-[var(--is-color-ink-950)]">
                      Maya &amp; Liam
                    </h3>
                    <div className="my-4 h-px bg-[var(--is-color-paper-200)]" />
                    <p className="text-sm font-semibold text-[var(--is-color-ink-950)]">
                      14 NOV 2026 · 6:00 PM
                    </p>
                    <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">
                      Glasshouse Pavilion, City Center
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                    <span className="rounded-[8px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] py-2.5 text-[var(--is-color-ink-900)]">
                      + Save .ics
                    </span>
                    <span className="rounded-[8px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] py-2.5 text-[var(--is-color-ink-900)]">
                      Maps Pin ↗
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTab("pass")}
                    className="w-full rounded-[10px] bg-[var(--is-color-terracotta-600)] py-3 text-sm font-semibold text-white"
                  >
                    RSVP in 10 seconds →
                  </button>
                </div>
              )}

              {tab === "accessible" && (
                <div className="flex h-[390px] flex-col justify-between bg-white p-6 text-left text-black">
                  <div>
                    <span className="inline-block rounded bg-black px-3 py-1 text-xs font-bold tracking-wider text-white uppercase">
                      High-Contrast View
                    </span>
                    <h3 className="mt-4 text-2xl font-bold leading-snug">
                      Maya &amp; Liam Celebration
                    </h3>
                    <p className="mt-2 text-base font-semibold">
                      14 Nov 2026 · 6:00 PM
                    </p>
                    <p className="mt-2 text-sm leading-relaxed">
                      Glasshouse Pavilion, 240 Harbor Blvd, City Center.
                    </p>
                  </div>
                  <div className="rounded-[10px] border-2 border-black p-3 text-sm font-bold">
                    Audio playback available
                  </div>
                </div>
              )}

              {tab === "pass" && (
                <div className="flex h-[390px] flex-col items-center justify-between bg-[var(--is-color-paper-0)] p-6 text-center">
                  <div>
                    <p className="eyebrow text-[#059669]">RSVP Confirmed</p>
                    <h3 className="font-display mt-1 text-2xl font-bold text-[var(--is-color-ink-950)]">
                      Patel Family
                    </h3>
                    <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">
                      4 guests · Vegetarian · Shuttle
                    </p>
                  </div>

                  <div
                    className="rounded-[14px] border border-[var(--is-color-paper-200)] bg-white p-3 shadow-sm"
                    aria-hidden="true"
                  >
                    <svg viewBox="0 0 84 84" className="h-28 w-28 text-[var(--is-color-ink-950)]">
                      <rect x="4" y="4" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="11" y="11" width="8" height="8" fill="currentColor" />
                      <rect x="58" y="4" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="65" y="11" width="8" height="8" fill="currentColor" />
                      <rect x="4" y="58" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="4" />
                      <rect x="11" y="65" width="8" height="8" fill="currentColor" />
                      <rect x="34" y="10" width="6" height="6" fill="currentColor" />
                      <rect x="44" y="18" width="6" height="12" fill="currentColor" />
                      <rect x="34" y="34" width="16" height="16" fill="currentColor" />
                      <rect x="10" y="36" width="14" height="6" fill="currentColor" />
                      <rect x="58" y="36" width="14" height="6" fill="currentColor" />
                      <rect x="36" y="58" width="10" height="10" fill="currentColor" />
                      <rect x="56" y="56" width="12" height="12" fill="currentColor" />
                      <rect x="72" y="68" width="8" height="8" fill="currentColor" />
                    </svg>
                  </div>

                  <p className="text-xs font-medium text-[var(--is-color-ink-600)]">
                    Private token link included to edit headcounts later.
                  </p>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
