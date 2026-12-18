"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

const DEMO_PALETTES = [
  { id: "emerald", name: "Forest Emerald", bg: "#0f3d2e", fg: "#ffffff", accent: "#e5c158", border: "#0f5132" },
  { id: "alabaster", name: "Alabaster White", bg: "#ffffff", fg: "#111111", accent: "#0f5132", border: "#c9c4b8" },
  { id: "blush", name: "Blush Rose", bg: "#fff1f2", fg: "#881337", accent: "#be123c", border: "#fda4af" },
] as const;

/** Interactive product demos on the landing page with neutral example copy. */
export function ProductStory({ chapter }: { chapter: "invitation" | "customise" }) {
  const root = useRef<HTMLElement>(null);
  const [names, setNames] = useState("Maya & Liam");
  const [count, setCount] = useState(4);
  const [demoTheme, setDemoTheme] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".story-paper", {
          y: 18,
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top bottom",
            end: "center center",
            scrub: 0.6,
          },
        });
      }, root);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  const pal = DEMO_PALETTES[demoTheme] ?? DEMO_PALETTES[0]!;

  return chapter === "invitation" ? (
    <section className="editorial-spread" ref={root}>
      <div className="story-paper invitation-specimen">
        <p className="eyebrow">Sample card</p>
        <h2>Maya &amp; Liam</h2>
        <p>Join us for an evening of celebration and dinner.</p>
        <div className="invitation-date">
          14{" "}
          <span>
            NOVEMBER
            <br />
            2026 - 6:00 PM
          </span>
        </div>
        <p className="text-sm font-medium text-[var(--is-color-ink-700)]">
          Glasshouse Pavilion - City Center
        </p>
      </div>

      <div className="editorial-copy">
        <p className="eyebrow">One cohesive schedule</p>
        <h2>Clear event timings without multi-page clutter.</h2>
        <p>
          Whether you are hosting one dinner or three back-to-back celebrations, guests see every
          time, venue, and map pin on a single scannable card.
        </p>
        <ol className="ceremony-timeline">
          <li>
            <time>5:30 PM</time>
            <div>
              <h3>Welcome Drinks</h3>
              <p>Garden courtyard arrival and family photos.</p>
            </div>
          </li>
          <li>
            <time>6:30 PM</time>
            <div>
              <h3>Main Ceremony</h3>
              <p>Vows and celebration in the Glasshouse Pavilion.</p>
            </div>
          </li>
          <li>
            <time>8:00 PM</time>
            <div>
              <h3>Dinner &amp; Music</h3>
              <p>Seated dinner with vegetarian and dietary options.</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  ) : (
    <section ref={root} className="product-story">
      <div className="editorial-spread">
        <div className="editorial-copy">
          <p className="eyebrow">Live studio preview</p>
          <h2>Make it yours in seconds. Download free.</h2>
          <p>
            Type your names and pick a palette below to see how fast the card updates. In the full
            studio, click directly on any text on the card and export a crisp PNG, JPG, or PDF.
          </p>
          <Link href="/studio" className="atelier-link mt-3">
            Open the free studio →
          </Link>
        </div>

        <div className="story-paper editor-demo">
          <div className="demo-toolbar">
            <span>CARD STUDIO</span>
            <span>Live sample</span>
          </div>
          <label htmlFor="demo-names">Names or event headline</label>
          <input
            id="demo-names"
            maxLength={60}
            value={names}
            onChange={(e) => setNames(e.target.value)}
          />

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[var(--is-color-ink-600)]">Theme:</span>
            {DEMO_PALETTES.map((p, idx) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setDemoTheme(idx)}
                aria-pressed={demoTheme === idx}
                aria-label={`Switch sample to ${p.name}`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  demoTheme === idx
                    ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-paper-100)] text-[var(--is-color-ink-950)]"
                    : "border-[var(--is-color-paper-200)] text-[var(--is-color-ink-700)]"
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ background: p.bg, border: `1px solid ${p.border}` }}
                />
                {p.name}
              </button>
            ))}
          </div>

          <div
            className="demo-preview transition-colors duration-300"
            style={{ background: pal.bg, color: pal.fg, borderColor: pal.border }}
          >
            <p className="eyebrow" style={{ color: pal.accent }}>
              You are invited
            </p>
            <p className="demo-names transition-colors duration-300" style={{ color: pal.fg }}>
              {names || "Your headline here"}
            </p>
            <p className="opacity-85" style={{ color: pal.fg }}>
              14 NOVEMBER 2026 - 6:00 PM
            </p>
          </div>
        </div>
      </div>

      <div className="editorial-spread rsvp-spread">
        <div className="story-paper rsvp-demo">
          <p className="eyebrow">Family RSVP sample</p>
          <h3>Count the whole household in one reply.</h3>
          <label htmlFor="demo-count">People attending</label>
          <input
            id="demo-count"
            type="range"
            min="1"
            max="12"
            value={count}
            onChange={(e) => setCount(Number(e.target.value))}
          />
          <output htmlFor="demo-count" aria-live="polite">
            {count} <span>{count === 1 ? "person" : "people"} - one family response</span>
          </output>
          <p>No guest account needed. This sample does not submit a response.</p>
        </div>

        <div className="editorial-copy">
          <p className="eyebrow">Zero messy WhatsApp threads</p>
          <h2>Exact headcounts for your caterer.</h2>
          <p>
            Unlike a flat Canva image where guests reply across dozens of chat threads, one link
            collects per-event guest counts, meal notes, and CSV exports automatically.
          </p>
        </div>
      </div>
    </section>
  );
}
