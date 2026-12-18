"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { Envelope3D } from "@/components/Envelope3D";

const Hero3D = dynamic(() => import("./Hero3D").then((m) => m.Hero3D), {
  ssr: false,
  loading: () => <Envelope3D />,
});

class SceneBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

const HERO_ENVELOPE_THEMES = [
  { id: "sapphire", label: "Royal Sapphire", back: "#1e3a8a", pocket: "#1d4ed8" },
  { id: "emerald", label: "Forest Emerald", back: "#064e3b", pocket: "#047857" },
  { id: "berry", label: "Rose Berry", back: "#881337", pocket: "#be123c" },
  { id: "violet", label: "Electric Violet", back: "#4c1d95", pocket: "#6d28d9" },
  { id: "teal", label: "Ocean Teal", back: "#0f766e", pocket: "#0d9488" },
] as const;

export function Hero() {
  const reduced = useReducedMotion();
  const [capable, setCapable] = useState(false);
  const [open, setOpen] = useState(false);
  const [themeIdx, setThemeIdx] = useState(0);
  const theme = HERO_ENVELOPE_THEMES[themeIdx] ?? HERO_ENVELOPE_THEMES[0];

  useEffect(() => {
    if (reduced || window.innerWidth < 768) {
      setCapable(false);
      return;
    }
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      setCapable(Boolean(gl));
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setCapable(false);
    }
  }, [reduced]);

  const fallback = (
    <Envelope3D
      open={open}
      onToggle={() => setOpen((v) => !v)}
      envelopeColor={theme.back}
      pocketColor={theme.pocket}
    />
  );

  return (
    <section
      className="relative overflow-hidden bg-[var(--is-color-paper-0)]"
      aria-label="Interactive invitation studio"
    >
      <div className="atelier-hero">
        <div className="atelier-hero-copy">
          <p className="eyebrow">Design free - Download image or publish live link</p>
          <h1>
            Design invitations like Canva. Share a living link.
          </h1>
          <p className="hero-description">
            Click directly on any template to edit names, dates, and venues, and download PNG or PDF
            cards for free. Ready for RSVPs? Publish a permanent link with instant family headcounts,
            Google Maps, and live updates for ₹99.
          </p>
          <div className="hero-actions">
            <Link href="/studio" className="atelier-button">
              Design in free studio →
            </Link>
            <Link className="atelier-link" href="/showcase">
              Explore templates
            </Link>
          </div>
          <div className="hero-meta">
            <span>No login needed to edit &amp; download</span>
            <span aria-hidden="true">-</span>
            <span>₹99 one-time interactive link</span>
            <span aria-hidden="true">-</span>
            <span>Test mode checkout</span>
          </div>
        </div>

        <div className="atelier-hero-art">
          <p className="edition-label">Interactive card preview</p>
          <div className={`invitation-stage ${open ? "is-open" : ""}`}>
            {capable ? (
              <SceneBoundary fallback={fallback}>
                <Hero3D
                  open={open}
                  onToggle={() => setOpen((v) => !v)}
                  onFailure={() => setCapable(false)}
                  envelopeColor={theme.back}
                  pocketColor={theme.pocket}
                />
              </SceneBoundary>
            ) : (
              fallback
            )}
          </div>
          <div className="relative z-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              className="invitation-control"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
            >
              {open ? "Close envelope" : "Open sample invitation"}
            </button>
            <div
              className="flex items-center gap-1.5 rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] px-2.5 py-1.5"
              aria-label="Envelope finish"
            >
              {HERO_ENVELOPE_THEMES.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeIdx(idx)}
                  aria-label={`Try ${t.label} envelope`}
                  aria-pressed={idx === themeIdx}
                  className={`h-5 w-5 rounded-full border transition-transform ${
                    idx === themeIdx
                      ? "scale-110 border-[var(--is-color-ink-950)] ring-2 ring-[var(--is-color-terracotta-600)]"
                      : "border-black/20"
                  }`}
                  style={{ background: t.back }}
                />
              ))}
            </div>
          </div>
          <p className="hero-art-caption">
            Sample card - Maya &amp; Liam
          </p>
        </div>
      </div>
    </section>
  );
}
