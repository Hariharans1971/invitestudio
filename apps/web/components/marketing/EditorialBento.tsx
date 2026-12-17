"use client";

import { useState } from "react";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";
import { CardCorners } from "@/components/card/CardOrnament";

const SYSTEM_SWATCHES = [
  {
    id: "tamil-heritage",
    name: "Tamil Heritage",
    font: "Fraunces + Noto Sans Tamil",
    bg: "#5c1a20",
    fg: "#fdfbf6",
    accent: "#edd38e",
    sampleEn: "Subha Muhurtham",
    sampleTa: "சுப முகூர்த்தம்",
  },
  {
    id: "modern-editorial",
    name: "Modern Editorial",
    font: "Fraunces + Inter Tight",
    bg: "#fdfbf6",
    fg: "#14100c",
    accent: "#b4451f",
    sampleEn: "Together Forever",
    sampleTa: "என்றும் அன்புடன்",
  },
  {
    id: "joyful-celebrations",
    name: "Joyful Celebrations",
    font: "Fraunces + Plus Jakarta",
    bg: "#13312a",
    fg: "#fdfbf6",
    accent: "#f3c778",
    sampleEn: "Let’s Celebrate",
    sampleTa: "மகிழ்ச்சி திருநாள்",
  },
  {
    id: "royal-luxury",
    name: "Royal Luxury",
    font: "Fraunces + Gold Foil",
    bg: "#191512",
    fg: "#fdfbf6",
    accent: "#e2bf6b",
    sampleEn: "The Grand Union",
    sampleTa: "திருமண விழா",
  },
] as const;

/**
 * Interactive editorial bento grid (inspired by Linear/Attio product-as-demo cards
 * and Awwwards paper-craft tactility, interpreted originally in Kolam & Ink).
 */
export function EditorialBento() {
  const [scriptMode, setScriptMode] = useState<"both" | "ta" | "en">("both");
  const [healthSimulatedIssue, setHealthSimulatedIssue] = useState(false);
  const [linkUpdated, setLinkUpdated] = useState(false);
  const [systemIdx, setSystemIdx] = useState(0);

  const activeSystem = SYSTEM_SWATCHES[systemIdx] ?? SYSTEM_SWATCHES[0]!;

  return (
    <section
      className="rule bg-[var(--is-color-paper-50)] py-20 sm:py-24"
      aria-label="Studio craft and live interactive checks"
    >
      <div className="mx-auto max-w-6xl px-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">02C / Craft meets engineering</p>
            <h2 className="font-display mt-2 text-3xl leading-[1.15] tracking-tight sm:text-5xl">
              Editorial stationery,{" "}
              <em className="text-[var(--is-color-maroon-800)] italic font-normal">
                verified down to the pixel.
              </em>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--is-color-ink-700)] sm:text-base">
              Every detail is interactive — from bilingual Tamil baseline pairing and 17-rule
              health checks to instant link updates and test PDF invoices.
            </p>
          </div>
          <Link href="/features" className="atelier-link">
            See all platform pillars →
          </Link>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-6">
          {/* Bento 1 (wide): Bilingual Tamil + English Typography */}
          <Reveal className="md:col-span-3">
            <article className="story-paper flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow">Bilingual typography</p>
                  <div
                    className="inline-flex rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-0.5 text-[11px]"
                    role="group"
                    aria-label="Toggle script preview"
                  >
                    {(
                      [
                        ["both", "EN + தமிழ்"],
                        ["ta", "தமிழ்"],
                        ["en", "EN"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setScriptMode(id)}
                        aria-pressed={scriptMode === id}
                        className={`rounded-full px-2.5 py-0.5 transition-colors ${
                          scriptMode === id
                            ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
                            : "text-[var(--is-color-ink-700)]"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <h3 className="font-display mt-3 text-2xl text-[var(--is-color-ink-950)]">
                  Tamil &amp; English on one baseline
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                  Mukta Malar &amp; Noto Sans Tamil are paired with Fraunces and measured for
                  320px wrap safety so elders read effortlessly.
                </p>
              </div>

              <div className="mt-5 rounded-[12px] border border-[var(--is-color-gold-500)]/45 bg-[var(--is-color-paper-0)] p-4 text-center">
                {scriptMode !== "ta" && (
                  <p className="font-display text-2xl text-[var(--is-color-maroon-800)]">
                    Subha Muhurtham · 06:30 AM
                  </p>
                )}
                {scriptMode !== "en" && (
                  <p lang="ta" className="font-tamil mt-1 text-lg font-medium text-[var(--is-color-ink-900)]">
                    சுப முகூர்த்தம் · காலை 06:30 மணி
                  </p>
                )}
                <p className="mt-2 text-[11px] font-medium text-[var(--is-color-ink-700)]">
                  ✓ Overflow-checked across 320px–1920px viewports
                </p>
              </div>
            </article>
          </Reveal>

          {/* Bento 2 (wide): 17-Rule Health Check Simulator */}
          <Reveal className="md:col-span-3" delay={60}>
            <article className="story-paper flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow">HC-01 .. HC-17 Gate</p>
                  <button
                    type="button"
                    onClick={() => setHealthSimulatedIssue((v) => !v)}
                    aria-pressed={healthSimulatedIssue}
                    className="rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] px-3 py-1 text-[11px] font-medium text-[var(--is-color-ink-900)] transition-colors hover:border-[var(--is-color-maroon-800)]"
                  >
                    {healthSimulatedIssue ? "Fix missing venue ✓" : "Simulate missing venue"}
                  </button>
                </div>
                <h3 className="font-display mt-3 text-2xl text-[var(--is-color-ink-950)]">
                  17-rule Invitation Health Check
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                  Catches missing venues, overlapping rituals, low colour contrast, and Tamil wrap
                  issues before your guests see them.
                </p>
              </div>

              <div className="mt-5 space-y-2 rounded-[12px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--is-color-ink-900)]">
                    HC-04 · Ceremony venue linked
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      healthSimulatedIssue
                        ? "bg-[#fde8e6] text-[var(--is-color-semantic-danger)]"
                        : "bg-[#e3f2e9] text-[var(--is-color-semantic-success)]"
                    }`}
                  >
                    {healthSimulatedIssue ? "Blocking · Jump to Venues" : "Passed"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--is-color-ink-900)]">
                    HC-09 · WCAG AA contrast &amp; Tamil fit
                  </span>
                  <span className="rounded-full bg-[#e3f2e9] px-2.5 py-0.5 text-[11px] font-medium text-[var(--is-color-semantic-success)]">
                    Passed
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--atelier-rule)] pt-2">
                  <span className="text-[var(--is-color-ink-700)]">Publish status</span>
                  <span className="font-semibold text-[var(--is-color-maroon-800)]">
                    {healthSimulatedIssue ? "1 blocking · Fix in 1 click" : "0 blocking · Ready to publish"}
                  </span>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Bento 3 (2-col): Four Design Systems Swatch */}
          <Reveal className="md:col-span-2" delay={100}>
            <article className="story-paper relative flex h-full flex-col justify-between overflow-hidden p-5">
              <div>
                <p className="eyebrow">4 Design systems</p>
                <h3 className="font-display mt-2 text-xl text-[var(--is-color-ink-950)]">
                  83 templates, 4 aesthetics
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Select design system">
                  {SYSTEM_SWATCHES.map((sys, idx) => (
                    <button
                      key={sys.id}
                      type="button"
                      onClick={() => setSystemIdx(idx)}
                      aria-pressed={systemIdx === idx}
                      className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                        systemIdx === idx
                          ? "border-[var(--is-color-maroon-800)] bg-[var(--is-color-maroon-800)] font-medium text-[var(--is-color-paper-50)]"
                          : "border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-800)]"
                      }`}
                    >
                      {sys.name}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="relative mt-4 overflow-hidden rounded-[12px] p-4 text-center transition-colors duration-300"
                style={{
                  background: activeSystem.bg,
                  color: activeSystem.fg,
                  border: `1px solid ${activeSystem.accent}66`,
                }}
              >
                <CardCorners layout="ceremonial" color={activeSystem.accent} />
                <p
                  className="text-[10px] font-semibold tracking-[0.2em] uppercase"
                  style={{ color: activeSystem.accent }}
                >
                  {activeSystem.font}
                </p>
                <p className="font-display mt-2 text-xl" style={{ color: activeSystem.accent }}>
                  {activeSystem.sampleEn}
                </p>
                <p lang="ta" className="font-tamil mt-0.5 text-xs" style={{ color: activeSystem.fg }}>
                  {activeSystem.sampleTa}
                </p>
              </div>
            </article>
          </Reveal>

          {/* Bento 4 (2-col): Living Link — Edit after sharing */}
          <Reveal className="md:col-span-2" delay={140}>
            <article className="story-paper flex h-full flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="eyebrow">One living link</p>
                  <button
                    type="button"
                    onClick={() => setLinkUpdated((v) => !v)}
                    aria-pressed={linkUpdated}
                    className="rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--is-color-maroon-800)]"
                  >
                    {linkUpdated ? "Reset time" : "Shift venue ↗"}
                  </button>
                </div>
                <h3 className="font-display mt-2 text-xl text-[var(--is-color-ink-950)]">
                  Update anytime, never resend PDFs
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                  Your URL stays locked for 12+ months even when hall timings shift.
                </p>
              </div>

              <div className="mt-4 rounded-[12px] border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-3.5 text-xs">
                <p className="truncate rounded bg-[var(--is-color-paper-100)] px-2.5 py-1 font-mono text-[11px] text-[var(--is-color-ink-900)]">
                  invitestudio.app/i/karthik-priya
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[var(--is-color-ink-700)]">Muhurtham</span>
                  <span className="font-semibold text-[var(--is-color-maroon-800)]">
                    {linkUpdated ? "07:15 AM · Lotus Hall" : "06:30 AM · Sri Krishna Hall"}
                  </span>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Bento 5 (2-col): ₹99 Checkout Output — Link + PDF Invoice */}
          <Reveal className="md:col-span-2" delay={180}>
            <article className="story-paper flex h-full flex-col justify-between p-5">
              <div>
                <p className="eyebrow">₹99 Test Mode Publish</p>
                <h3 className="font-display mt-2 text-xl text-[var(--is-color-ink-950)]">
                  Instant link &amp; PDF invoice
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
                  Complete one-time checkout to immediately unlock your guest URL, QR pass, and test
                  PDF invoice.
                </p>
              </div>

              <div className="mt-4 space-y-2 rounded-[12px] border border-[var(--is-color-gold-500)]/45 bg-[var(--is-color-paper-0)] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-[var(--is-color-ink-900)]">Live URL + QR</span>
                  <span className="rounded-full bg-[#e3f2e9] px-2 py-0.5 text-[10px] font-semibold text-[var(--is-color-semantic-success)]">
                    /i/slug Active
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--atelier-rule)] pt-2">
                  <span className="font-medium text-[var(--is-color-ink-900)]">Test Invoice PDF</span>
                  <span className="rounded-full bg-[#f7edd6] px-2 py-0.5 text-[10px] font-semibold text-[var(--is-color-semantic-warning)]">
                    TI-XXXX · Ready
                  </span>
                </div>
              </div>
            </article>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
