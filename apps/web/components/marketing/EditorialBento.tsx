"use client";

import { useState } from "react";
import Link from "next/link";
import { Reveal } from "@/components/Reveal";

const SYSTEM_SWATCHES = [
  {
    id: "indigo-studio",
    name: "Midnight Indigo",
    font: "Plus Jakarta Sans",
    bg: "#1e1b4b",
    fg: "#ffffff",
    accent: "#a5b4fc",
    sampleTitle: "Maya & Liam",
    sampleSub: "Saturday, 14 Nov - 6:00 PM",
  },
  {
    id: "crisp-editorial",
    name: "Crisp White",
    font: "Modern Editorial",
    bg: "#ffffff",
    fg: "#0f172a",
    accent: "#4f46e5",
    sampleTitle: "Nikhil & Sara",
    sampleSub: "Sunday, 22 Mar - 5:30 PM",
  },
  {
    id: "emerald-festive",
    name: "Forest Emerald",
    font: "Clean Sans",
    bg: "#064e3b",
    fg: "#ffffff",
    accent: "#6ee7b7",
    sampleTitle: "The Rao Family",
    sampleSub: "Open House - 10:30 AM",
  },
  {
    id: "charcoal-minimal",
    name: "Slate Noir",
    font: "Geometric Sans",
    bg: "#0f172a",
    fg: "#ffffff",
    accent: "#38bdf8",
    sampleTitle: "Aria’s 5th Birthday",
    sampleSub: "Garden Loft - 6:00 PM",
  },
] as const;

/**
 * Interactive high-contrast studio bento grid showing why InviteStudio beats static PNG tools.
 */
export function EditorialBento() {
  const [healthSimulatedIssue, setHealthSimulatedIssue] = useState(false);
  const [linkUpdated, setLinkUpdated] = useState(false);
  const [systemIdx, setSystemIdx] = useState(0);
  const [inlineHeadline, setInlineHeadline] = useState("Maya & Liam");

  const activeSystem = SYSTEM_SWATCHES[systemIdx] ?? SYSTEM_SWATCHES[0]!;

  return (
    <section
      className="rule bg-[var(--is-color-paper-50)] py-12 sm:py-16"
      aria-label="Studio craft and live interactive checks"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="eyebrow">Built to solve real invitation headaches</p>
            <h2 className="font-display mt-1 text-3xl font-bold leading-tight tracking-tight text-[var(--is-color-ink-950)] sm:text-4xl">
              Edit directly on the card, download free, or share live.
            </h2>
            <p className="mt-2 text-base leading-relaxed text-[var(--is-color-ink-700)]">
              Static design tools stop at an image file. InviteStudio gives you Canva-style editing
              and free downloads plus live RSVP tracking, venue updates, and instant PDF receipts.
            </p>
          </div>
          <Link href="/features" className="atelier-link">
            Explore all features →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-6">
          {/* Bento 1: Direct click-to-edit on the card */}
          <Reveal className="md:col-span-3">
            <article className="story-paper flex h-full flex-col justify-between p-6">
              <div>
                <p className="eyebrow">Direct on-card editing</p>
                <h3 className="font-display mt-2 text-2xl font-bold text-[var(--is-color-ink-950)]">
                  Click the card text to edit — zero sample clutter
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                  Start with clean fields and edit directly inside the card preview. Try typing
                  inside the card below right now.
                </p>
              </div>

              <div className="mt-5 rounded-[14px] border-2 border-[var(--is-color-terracotta-600)]/30 bg-[var(--is-color-paper-50)] p-5 text-center">
                <p className="text-xs font-semibold tracking-wider text-[var(--is-color-terracotta-600)] uppercase">
                  Click headline to type
                </p>
                <input
                  aria-label="Try editing card headline"
                  value={inlineHeadline}
                  onChange={(e) => setInlineHeadline(e.target.value)}
                  className="font-display mt-2 w-full rounded-[8px] border border-dashed border-[var(--is-color-terracotta-600)]/45 bg-white px-3 py-2 text-center text-2xl font-bold text-[var(--is-color-ink-950)] focus:outline-2 focus:outline-[var(--is-color-terracotta-600)]"
                />
                <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">
                  Export PNG, JPG, or PDF free anytime
                </p>
              </div>
            </article>
          </Reveal>

          {/* Bento 2: 17-Rule Health Check Simulator */}
          <Reveal className="md:col-span-3" delay={50}>
            <article className="story-paper flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="eyebrow">Automated pre-publish check</p>
                  <button
                    type="button"
                    onClick={() => setHealthSimulatedIssue((v) => !v)}
                    aria-pressed={healthSimulatedIssue}
                    className="rounded-full border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] px-3.5 py-1.5 text-xs font-semibold text-[var(--is-color-ink-900)] transition-colors hover:border-[var(--is-color-terracotta-600)]"
                  >
                    {healthSimulatedIssue ? "Fix missing venue" : "Simulate missing venue"}
                  </button>
                </div>
                <h3 className="font-display mt-2 text-2xl font-bold text-[var(--is-color-ink-950)]">
                  Catch broken links &amp; missing dates before guests do
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                  Checks missing venues, overlapping events, past dates, and low text contrast —
                  and jumps straight to the field to fix it.
                </p>
              </div>

              <div className="mt-5 space-y-2.5 rounded-[14px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] p-4 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[var(--is-color-ink-900)]">
                    Venue &amp; address linked
                  </span>
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-semibold ${
                      healthSimulatedIssue
                        ? "bg-[#fee2e2] text-[#991b1b]"
                        : "bg-[#d1fae5] text-[#065f46]"
                    }`}
                  >
                    {healthSimulatedIssue ? "Action needed" : "Passed"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[var(--is-color-ink-900)]">
                    WCAG AA contrast &amp; mobile wrap
                  </span>
                  <span className="rounded-full bg-[#d1fae5] px-3 py-0.5 text-xs font-semibold text-[#065f46]">
                    Passed
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--is-color-paper-200)] pt-2.5">
                  <span className="text-[var(--is-color-ink-700)]">Publish status</span>
                  <span className="font-semibold text-[var(--is-color-terracotta-600)]">
                    {healthSimulatedIssue ? "1 issue - Click to fix" : "Ready to publish"}
                  </span>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Bento 3: High-contrast palette switcher */}
          <Reveal className="md:col-span-2" delay={90}>
            <article className="story-paper flex h-full flex-col justify-between p-6">
              <div>
                <p className="eyebrow">80+ curated templates</p>
                <h3 className="font-display mt-2 text-xl font-bold text-[var(--is-color-ink-950)]">
                  Switch themes in one click
                </h3>
                <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Select design system">
                  {SYSTEM_SWATCHES.map((sys, idx) => (
                    <button
                      key={sys.id}
                      type="button"
                      onClick={() => setSystemIdx(idx)}
                      aria-pressed={systemIdx === idx}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        systemIdx === idx
                          ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-terracotta-600)] text-white"
                          : "border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] text-[var(--is-color-ink-800)]"
                      }`}
                    >
                      {sys.name}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="mt-4 rounded-[12px] p-4 text-center transition-colors duration-200"
                style={{
                  background: activeSystem.bg,
                  color: activeSystem.fg,
                  border: `1px solid ${activeSystem.accent}`,
                }}
              >
                <p className="text-xs font-semibold tracking-wider uppercase" style={{ color: activeSystem.accent }}>
                  {activeSystem.font}
                </p>
                <p className="font-display mt-1.5 text-xl font-bold" style={{ color: activeSystem.fg }}>
                  {activeSystem.sampleTitle}
                </p>
                <p className="mt-1 text-xs opacity-85" style={{ color: activeSystem.fg }}>
                  {activeSystem.sampleSub}
                </p>
              </div>
            </article>
          </Reveal>

          {/* Bento 4: Living Link — Edit after sharing */}
          <Reveal className="md:col-span-2" delay={120}>
            <article className="story-paper flex h-full flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="eyebrow">One living link</p>
                  <button
                    type="button"
                    onClick={() => setLinkUpdated((v) => !v)}
                    aria-pressed={linkUpdated}
                    className="rounded-full border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-50)] px-3 py-1 text-xs font-semibold text-[var(--is-color-terracotta-600)]"
                  >
                    {linkUpdated ? "Reset time" : "Update time"}
                  </button>
                </div>
                <h3 className="font-display mt-2 text-xl font-bold text-[var(--is-color-ink-950)]">
                  Never re-send corrected images
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                  Edit the hall or timing anytime. Your shared link updates everywhere instantly.
                </p>
              </div>

              <div className="mt-4 rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] p-3.5 text-sm">
                <p className="truncate rounded bg-white px-2.5 py-1.5 font-mono text-xs text-[var(--is-color-ink-900)]">
                  invitestudio.app/i/maya-liam
                </p>
                <div className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-[var(--is-color-ink-600)]">Ceremony</span>
                  <span className="font-semibold text-[var(--is-color-terracotta-600)]">
                    {linkUpdated ? "7:00 PM · Grand Ballroom" : "6:00 PM · Glasshouse"}
                  </span>
                </div>
              </div>
            </article>
          </Reveal>

          {/* Bento 5: Instant Checkout Output */}
          <Reveal className="md:col-span-2" delay={150}>
            <article className="story-paper flex h-full flex-col justify-between p-6">
              <div>
                <p className="eyebrow">Free export or ₹99 live</p>
                <h3 className="font-display mt-2 text-xl font-bold text-[var(--is-color-ink-950)]">
                  Instant link, QR &amp; PDF invoice
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
                  Download card images free, or pay ₹99 once to unlock live RSVPs and an automated
                  test invoice.
                </p>
              </div>

              <div className="mt-4 space-y-2 rounded-[12px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[var(--is-color-ink-900)]">PNG / JPG / PDF</span>
                  <span className="rounded-full bg-[#d1fae5] px-2.5 py-0.5 font-semibold text-[#065f46]">
                    Free download
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--is-color-paper-200)] pt-2">
                  <span className="font-semibold text-[var(--is-color-ink-900)]">Live Link + Invoice</span>
                  <span className="rounded-full bg-[#e0e7ff] px-2.5 py-0.5 font-semibold text-[#3730a3]">
                    ₹99 one-time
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
