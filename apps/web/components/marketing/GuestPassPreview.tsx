"use client";

import { useState } from "react";
import Link from "next/link";
import { CardCorners, CardDivider, WaxSeal } from "@/components/card/CardOrnament";
import { Reveal } from "@/components/Reveal";

type GuestTab = "envelope" | "card" | "elder" | "pass";

const TABS: Array<{ id: GuestTab; label: string; caption: string }> = [
  { id: "envelope", label: "01 · Sealed", caption: "Guests break your monogram wax seal in any browser." },
  { id: "card", label: "02 · Living Card", caption: "Bilingual timings, map pin, and one-tap calendar save." },
  { id: "elder", label: "03 · Elder View", caption: "High-contrast oversized typography for grandparents." },
  { id: "pass", label: "04 · QR Pass", caption: "Confirmed household count + entry QR at the mandapam." },
];

/**
 * Interactive guest mobile showcase (inspired by Greenvelope unboxing & Invoria
 * mobile guest itineraries, built with pure CSS/SVG for zero-JS-heavy previews).
 */
export function GuestPassPreview() {
  const [tab, setTab] = useState<GuestTab>("envelope");
  const activeMeta = TABS.find((t) => t.id === tab) ?? TABS[0]!;

  return (
    <section
      className="rule bg-[var(--is-color-paper-100)] py-20 sm:py-24"
      aria-label="Interactive guest mobile experience"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1fr_0.95fr]">
        <div>
          <p className="eyebrow">04B / Designed for every guest</p>
          <h2 className="font-display mt-2 text-3xl leading-[1.15] tracking-tight sm:text-5xl">
            From breaking the seal to{" "}
            <em className="text-[var(--is-color-maroon-800)] italic font-normal">
              gate QR check-in.
            </em>
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--is-color-ink-700)] sm:text-base">
            No app store download. No guest sign-in. Tap through the exact four moments your
            relatives experience when they open your WhatsApp link.
          </p>

          <div
            className="mt-7 grid grid-cols-2 gap-2.5 sm:max-w-md"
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
                  className={`rounded-[12px] border px-3.5 py-2.5 text-left text-xs transition-all ${
                    selected
                      ? "border-[var(--is-color-maroon-800)] bg-[var(--is-color-maroon-800)] font-medium text-[var(--is-color-paper-50)] shadow-sm"
                      : "border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-800)] hover:border-[var(--is-color-maroon-800)]/45"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-sm font-medium text-[var(--is-color-ink-800)]">
            {activeMeta.caption}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <Link href="/showcase" className="atelier-link">
              Inspect full specimen viewer ↗
            </Link>
            <Link href="/how-it-works" className="atelier-link">
              How publishing works →
            </Link>
          </div>
        </div>

        <Reveal>
          <div className="mx-auto w-full max-w-[340px] rounded-[34px] border-2 border-[var(--is-color-ink-900)]/20 bg-[var(--is-color-ink-950)] p-3 shadow-[0_28px_60px_rgba(20,16,12,0.22)]">
            <div className="mx-auto mb-2.5 h-1.5 w-14 rounded-full bg-white/20" aria-hidden="true" />
            <div className="relative min-h-[410px] overflow-hidden rounded-[24px] bg-[var(--is-color-paper-50)]">
              {tab === "envelope" && (
                <div className="flex h-[410px] flex-col items-center justify-center bg-[#5c1a20] px-6 text-center text-[#fdfbf6]">
                  <p className="text-[10px] font-semibold tracking-[0.22em] text-[#edd38e] uppercase">
                    CHENNAI POSTMARK · 2027
                  </p>
                  <div className="my-6">
                    <WaxSeal label="K·P" bg="#c99a3c" fg="#2e0a0e" size="lg" />
                  </div>
                  <p className="font-display text-2xl text-[#fdfbf6]">Karthik &amp; Priya</p>
                  <p lang="ta" className="font-tamil mt-1 text-sm text-[#f8f3e9]">
                    கார்த்திக் &amp; பிரியா
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab("card")}
                    className="mt-6 rounded-full border border-[#edd38e]/70 bg-[#2e0a0e] px-5 py-2 text-xs font-medium text-[#fdfbf6] transition-transform hover:scale-105"
                  >
                    Tap seal to open ↗
                  </button>
                </div>
              )}

              {tab === "card" && (
                <div className="relative flex h-[410px] flex-col justify-between p-6 text-center">
                  <CardCorners layout="ceremonial" color="var(--is-color-gold-500)" />
                  <div>
                    <p className="eyebrow">Subha Muhurtham</p>
                    <h3 className="font-display mt-2 text-2xl text-[var(--is-color-maroon-800)]">
                      Karthik &amp; Priya
                    </h3>
                    <p lang="ta" className="font-tamil mt-1 text-xs text-[var(--is-color-ink-700)]">
                      அன்புடன் அழைக்கிறோம்
                    </p>
                    <CardDivider color="var(--is-color-gold-500)" className="my-4" />
                    <p className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-900)]">
                      10 FEB 2027 · 06:30 AM IST
                    </p>
                    <p className="mt-1 text-xs text-[var(--is-color-ink-700)]">
                      Sri Krishna Mandapam, Mylapore
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] font-medium">
                    <span className="rounded-[8px] border border-[var(--atelier-rule)] bg-white py-2 text-[var(--is-color-ink-900)]">
                      + Save .ics
                    </span>
                    <span className="rounded-[8px] border border-[var(--atelier-rule)] bg-white py-2 text-[var(--is-color-ink-900)]">
                      Maps Pin ↗
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setTab("pass")}
                    className="w-full rounded-[10px] bg-[var(--is-color-maroon-800)] py-2.5 text-xs font-medium text-[#fdfbf6]"
                  >
                    RSVP for family →
                  </button>
                </div>
              )}

              {tab === "elder" && (
                <div className="flex h-[410px] flex-col justify-between bg-white p-6 text-left text-black">
                  <div>
                    <span className="inline-block rounded bg-black px-2.5 py-1 text-[11px] font-bold tracking-wider text-white uppercase">
                      Elder High-Contrast Mode
                    </span>
                    <h3 className="mt-4 text-2xl font-bold leading-snug">
                      கார்த்திக் &amp; பிரியா திருமணம்
                    </h3>
                    <p className="mt-2 text-base font-semibold">
                      10 Feb 2027 · 06:30 AM
                    </p>
                    <p className="mt-2 text-sm leading-relaxed">
                      Sri Krishna Mandapam, 14 Luz Church Rd, Mylapore, Chennai.
                    </p>
                  </div>
                  <div className="rounded-[10px] border-2 border-black p-3 text-sm font-bold">
                    🔊 Listen in Tamil / English
                  </div>
                </div>
              )}

              {tab === "pass" && (
                <div className="flex h-[410px] flex-col items-center justify-between bg-[var(--is-color-paper-0)] p-6 text-center">
                  <div>
                    <p className="eyebrow text-[var(--is-color-semantic-success)]">RSVP Confirmed</p>
                    <h3 className="font-display mt-1 text-2xl text-[var(--is-color-ink-950)]">
                      Sundar Family
                    </h3>
                    <p className="mt-1 text-xs text-[var(--is-color-ink-700)]">
                      4 guests · Muhurtham &amp; Reception · Pure Veg
                    </p>
                  </div>

                  {/* Stylized static SVG QR preview */}
                  <div
                    className="rounded-[14px] border border-[var(--atelier-rule)] bg-white p-3 shadow-sm"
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

                  <p className="text-[11px] font-medium text-[var(--is-color-ink-700)]">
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
