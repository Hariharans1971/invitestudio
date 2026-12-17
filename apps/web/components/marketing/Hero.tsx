"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { Envelope3D } from "@/components/Envelope3D";
import { Kolam } from "./Kolam";
import { FloatingPetals } from "@/components/card/CardAtmosphere";
import { GetStartedLink } from "./GetStartedLink";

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
  { id: "maroon", label: "Maroon Silk", back: "#52161b", pocket: "#752028" },
  { id: "emerald", label: "Royal Emerald", back: "#13312a", pocket: "#1b453b" },
  { id: "ink", label: "Midnight Brass", back: "#1c1917", pocket: "#2b2521" },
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
      className="relative overflow-hidden bg-[var(--is-color-paper-50)]"
      aria-label="An invitation worth opening"
    >
      <div className="atelier-hero">
        <div className="atelier-hero-copy">
          <p className="eyebrow">Made for togetherness · தமிழ் &amp; English</p>
          <h1>
            A little paper.
            <br />A lifetime of
            <br />
            <em>meaning.</em>
          </h1>
          <p className="hero-description">
            The warmth of a handwritten invitation. The ease of one living link. Bring your people
            together, beautifully.
          </p>
          <div className="hero-actions">
            <GetStartedLink className="atelier-button is-foil-shine relative overflow-hidden">
              Get started <span aria-hidden="true">↗</span>
            </GetStartedLink>
            <Link className="atelier-link" href="/showcase">
              Explore design showcase <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className="hero-meta">
            <span>Free to create &amp; preview</span>
            <span aria-hidden="true">·</span>
            <span>₹99 one-time publish</span>
            <span aria-hidden="true">·</span>
            <span>Test mode</span>
          </div>
        </div>

        <div className="atelier-hero-art">
          <FloatingPetals
            color="var(--is-color-gold-500)"
            secondary="var(--is-color-terracotta-400)"
            density="subtle"
          />
          <Kolam className="hero-kolam is-kolam-ambient" />
          <p className="edition-label">THE TOGETHER COLLECTION / 01</p>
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
              {open ? "↶ Fold & return" : "Break the seal · Open invitation"}
            </button>
            <div className="flex items-center gap-1.5 rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] px-2 py-1" aria-label="Envelope finish">
              {HERO_ENVELOPE_THEMES.map((t, idx) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setThemeIdx(idx)}
                  aria-label={`Try ${t.label} envelope`}
                  aria-pressed={idx === themeIdx}
                  className={`h-5 w-5 rounded-full border transition-transform ${
                    idx === themeIdx ? "scale-110 border-[var(--is-color-ink-950)] ring-1 ring-[var(--is-color-gold-500)]" : "border-black/15"
                  }`}
                  style={{ background: t.back }}
                />
              ))}
            </div>
          </div>
          <p className="hero-art-caption">
            Karthik &amp; Priya <span lang="ta">· கார்த்திக் &amp; பிரியா</span>
          </p>
        </div>
      </div>
    </section>
  );
}
