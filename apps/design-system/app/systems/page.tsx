"use client";

import { useState } from "react";
import { DESIGN_SYSTEMS, type DesignSystemId } from "@invitestudio/tokens";

export default function DesignSystemsShowcasePage() {
  const [activeId, setActiveId] = useState<DesignSystemId>("tamil-heritage");
  const active = DESIGN_SYSTEMS.find((d) => d.id === activeId) ?? DESIGN_SYSTEMS[0]!;

  return (
    <div className="ds-section max-w-4xl">
      <h1 className="ds-h1">Four Invitation Design Systems</h1>
      <p className="mt-2 leading-relaxed text-[var(--is-color-ink-700)]">
        Every InviteStudio template inherits from one of four distinct, culturally authentic design
        systems — each with defined colour tokens, Tamil-compatible typography, iconography, borders,
        textures, motion tokens and WCAG AA accessibility guarantees.
      </p>

      <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Design systems">
        {DESIGN_SYSTEMS.map((ds) => (
          <button
            key={ds.id}
            type="button"
            role="tab"
            aria-selected={ds.id === activeId}
            onClick={() => setActiveId(ds.id)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              ds.id === activeId
                ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                : "border border-[var(--is-color-ink-800)]/20 bg-white text-[var(--is-color-ink-800)] hover:bg-[var(--is-color-paper-100)]"
            }`}
          >
            {ds.name}
          </button>
        ))}
      </div>

      {/* Live Specimen Card */}
      <section
        className="mt-8 rounded-[18px] p-6 transition-colors sm:p-10"
        style={{
          background: active.colors.surface,
          color: active.colors.ink,
          border: `2px solid ${active.colors.border}`,
          boxShadow: active.shadows,
        }}
        aria-label={`${active.name} live specimen`}
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.18em] uppercase" style={{ color: active.colors.accent }}>
              {active.name} · <span lang="ta" className="font-tamil">{active.tamilName}</span>
            </p>
            <h2 className="font-display mt-2 text-3xl">{active.tagline}</h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed" style={{ color: active.colors.inkMuted }}>
              {active.personality}
            </p>
          </div>
          <div className="flex gap-2">
            {Object.entries(active.colors)
              .filter(([k]) => ["surface", "surfaceAlt", "ink", "accent", "secondary"].includes(k))
              .map(([k, hex]) => (
                <div key={k} className="text-center">
                  <div
                    className="h-9 w-9 rounded-full border border-black/15"
                    style={{ background: hex }}
                    title={`${k}: ${hex}`}
                  />
                  <span className="mt-1 block font-mono text-[10px]" style={{ color: active.colors.inkMuted }}>
                    {k}
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Live bilingual component sample */}
        <div
          className="mt-6 rounded-[14px] p-5"
          style={{
            background: active.colors.surfaceAlt,
            border: `1px solid ${active.colors.border}`,
          }}
        >
          <p lang="ta" className="font-tamil text-lg font-medium" style={{ color: active.colors.accent }}>
            அன்புடன் அழைக்கிறோம் · சுப முகூர்த்தம்
          </p>
          <p className="mt-1 text-sm" style={{ color: active.colors.ink }}>
            Live bilingual sample — Karthik &amp; Priya · 10 February 2027 · Chennai
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium"
              style={{
                background: active.colors.accent,
                color: active.id === "royal-luxury" ? "#13312a" : "#fdfbf6",
                borderRadius: active.controls.buttonRadius,
              }}
            >
              Primary CTA
            </button>
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium"
              style={{
                border: `1px solid ${active.colors.border}`,
                color: active.colors.ink,
                borderRadius: active.controls.buttonRadius,
              }}
            >
              Secondary CTA
            </button>
          </div>
        </div>
      </section>

      {/* Complete Specification Table */}
      <dl className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          ["Target occasions", active.occasions.join(" · ")],
          ["Display & body fonts", `${active.typography.display} / ${active.typography.body}`],
          ["Tamil script compatibility", active.typography.tamilCompatibility],
          ["Iconography", active.iconography],
          ["Spacing & grid", `${active.spacing.scale} · ${active.grid}`],
          ["Borders & shadows", `${active.borders} — ${active.shadows}`],
          ["Textures & illustration", `${active.textures} ${active.illustrationStyle}`],
          ["Photography treatment", active.photographyTreatment],
          ["Controls & states", `${active.controls.buttonStyle} ${active.controls.states}`],
          ["Motion tokens", `${active.motion.durationMs}ms ${active.motion.easing} — ${active.motion.signature}`],
        ].map(([dt, dd]) => (
          <div key={dt} className="rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-white p-4">
            <dt className="text-xs font-semibold tracking-wider text-[var(--is-color-terracotta-600)] uppercase">
              {dt}
            </dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-800)]">{dd}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 rounded-[12px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-100)] p-4">
        <h3 className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-700)] uppercase">
          Accessibility requirements
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--is-color-ink-700)]">
          {active.accessibility.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
