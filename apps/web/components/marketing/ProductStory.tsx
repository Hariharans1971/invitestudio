"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Kolam } from "./Kolam";
import { CardCorners, CardDivider } from "@/components/card/CardOrnament";
import { TiltCard } from "@/components/card/CardAtmosphere";
import { GetStartedLink } from "./GetStartedLink";

const DEMO_PALETTES = [
  { id: "paper", name: "Ivory & Maroon", bg: "#f8f3e9", fg: "#1f1a14", accent: "#5c1a20", border: "#c99a3c" },
  { id: "maroon", name: "Maroon & Gold", bg: "#5c1a20", fg: "#fdfbf6", accent: "#ddb55f", border: "#c99a3c" },
  { id: "night", name: "Ink & Brass", bg: "#14100c", fg: "#fdfbf6", accent: "#ddb55f", border: "#c99a3c" },
] as const;

/** Product examples are explicitly illustrative; no simulated purchase or RSVP. */
export function ProductStory({ chapter }: { chapter: "invitation" | "customise" }) {
  const root = useRef<HTMLElement>(null);
  const [names, setNames] = useState("Karthik & Priya");
  const [count, setCount] = useState(4);
  const [specimenLang, setSpecimenLang] = useState<"en" | "ta">("en");
  const [demoTheme, setDemoTheme] = useState(0);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const ctx = gsap.context(() => {
        gsap.from(".story-paper", {
          y: 26,
          rotation: -1.5,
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
      <TiltCard intensity={6}>
        <div className="story-paper invitation-specimen is-foil-shine overflow-hidden">
          <CardCorners layout="ceremonial" color="var(--is-color-gold-500)" />
          <div className="relative z-10 mb-3 flex justify-end">
            <div
              className="inline-flex rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-100)] p-0.5 text-[11px]"
              role="group"
              aria-label="Specimen language"
            >
              <button
                type="button"
                onClick={() => setSpecimenLang("en")}
                aria-pressed={specimenLang === "en"}
                className={`rounded-full px-2.5 py-0.5 transition-colors ${
                  specimenLang === "en"
                    ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
                    : "text-[var(--is-color-ink-700)]"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setSpecimenLang("ta")}
                aria-pressed={specimenLang === "ta"}
                className={`rounded-full px-2.5 py-0.5 transition-colors ${
                  specimenLang === "ta"
                    ? "bg-[var(--is-color-maroon-800)] text-[var(--is-color-paper-50)]"
                    : "text-[var(--is-color-ink-700)]"
                }`}
              >
                தமிழ்
              </button>
            </div>
          </div>

          <div className="mx-auto mb-4 h-28 w-44 overflow-hidden rounded-t-full rounded-b-[10px] border border-[var(--is-color-gold-500)]/60 shadow-sm">
            <img
              src="/images/temple-gopuram.jpg"
              alt="Sunlit South Indian temple gopuram courtyard"
              className="h-full w-full object-cover"
            />
          </div>
          <Kolam className="specimen-kolam" />
          <p className="eyebrow">
            {specimenLang === "ta"
              ? "பெற்றோர் & குடும்பத்தார் ஆசியுடன்"
              : "With the blessings of our families"}
          </p>
          <h2 className={specimenLang === "ta" ? "font-tamil" : ""}>
            {specimenLang === "ta" ? "கார்த்திக் & பிரியா" : <>Karthik <i>&amp;</i> Priya</>}
          </h2>
          <p lang="ta" className="font-tamil text-[var(--is-color-ink-700)]">
            அன்புடன் அழைக்கிறோம்
          </p>
          <p>
            {specimenLang === "ta"
              ? "உங்கள் வருகையும் ஆசியும் எங்கள் மகிழ்ச்சியை இரட்டிப்பாக்கும்."
              : "We would love to celebrate with you."}
          </p>
          <CardDivider color="var(--is-color-gold-500)" className="my-4" />
          <div className="invitation-date">
            10{" "}
            <span>
              FEBRUARY
              <br />
              2027 · 06:30 AM
            </span>
          </div>
          <p className="text-xs font-medium tracking-wide text-[var(--is-color-ink-700)]">
            {specimenLang === "ta"
              ? "ஸ்ரீ கிருஷ்ணா மண்டபம் · சென்னை"
              : "Sri Krishna Mandapam · Chennai"}
          </p>
        </div>
      </TiltCard>

      <div className="editorial-copy">
        <p className="eyebrow">01 / A warm welcome</p>
        <h2>
          Two languages.
          <br />
          <em>One heartfelt invitation.</em>
        </h2>
        <p>
          For the grandparents who read Tamil. For the cousins coming home. Every detail belongs in
          the same beautiful invitation.
        </p>
        <ol className="ceremony-timeline">
          <li>
            <time>06:30 AM</time>
            <div>
              <h3>Muhurtham</h3>
              <p lang="ta">முகூர்த்தம் · A sacred beginning</p>
            </div>
          </li>
          <li>
            <time>09:00 AM</time>
            <div>
              <h3>Breakfast together</h3>
              <p>Stay a little longer. There is always room at the table.</p>
            </div>
          </li>
          <li>
            <time>07:00 PM</time>
            <div>
              <h3>Reception</h3>
              <p>An evening of family, stories &amp; celebration.</p>
            </div>
          </li>
        </ol>
      </div>
    </section>
  ) : (
    <section ref={root} className="product-story">
      <div className="editorial-spread">
        <div className="editorial-copy">
          <p className="eyebrow">03 / Your words, your way</p>
          <h2>
            Make it personal.
            <br />
            <em>See it come alive.</em>
          </h2>
          <p>
            Try changing the names or paper palette. Your greeting card responds instantly. In the
            full studio, add your ceremonies, venues, photos and Tamil wording — then run the health
            check before sharing.
          </p>
          <GetStartedLink next="/create" authenticatedHref="/create" className="atelier-link">
            Get started in the studio →
          </GetStartedLink>
        </div>

        <TiltCard intensity={5}>
          <div className="story-paper editor-demo">
            <div className="demo-toolbar">
              <span>THE INVITATION STUDIO</span>
              <span>Interactive sample</span>
            </div>
            <label htmlFor="demo-names">Names on the invitation</label>
            <input
              id="demo-names"
              maxLength={60}
              value={names}
              onChange={(e) => setNames(e.target.value)}
            />

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-[var(--is-color-ink-600)]">Paper:</span>
              {DEMO_PALETTES.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setDemoTheme(idx)}
                  aria-pressed={demoTheme === idx}
                  aria-label={`Switch sample to ${p.name}`}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] transition-colors ${
                    demoTheme === idx
                      ? "border-[var(--is-color-ink-900)] bg-[var(--is-color-paper-100)] font-medium"
                      : "border-[var(--atelier-rule)] text-[var(--is-color-ink-700)]"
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
              className="demo-preview is-foil-shine relative overflow-hidden transition-colors duration-500"
              style={{ background: pal.bg, color: pal.fg, borderColor: pal.border }}
            >
              <CardCorners layout="ceremonial" color={pal.border} />
              <Kolam className="letter-kolam" />
              <p className="eyebrow" style={{ color: pal.accent }}>
                You are warmly invited
              </p>
              <p className="demo-names transition-colors duration-500" style={{ color: pal.accent }}>
                {names || "Your names here"}
              </p>
              <p lang="ta" className="font-tamil opacity-90" style={{ color: pal.fg }}>
                அன்புடன் அழைக்கிறோம்
              </p>
              <CardDivider color={pal.border} className="my-3 scale-75" />
              <p className="opacity-80" style={{ color: pal.fg }}>
                10 FEBRUARY 2027 · CHENNAI
              </p>
            </div>
          </div>
        </TiltCard>
      </div>

      <div className="editorial-spread rsvp-spread">
        <TiltCard intensity={5}>
          <div className="story-paper rsvp-demo">
            <p className="eyebrow">Family RSVP · Interactive sample</p>
            <h3>We’ll be there.</h3>
            <label htmlFor="demo-count">People attending the muhurtham</label>
            <input
              id="demo-count"
              type="range"
              min="1"
              max="12"
              value={count}
              onChange={(e) => setCount(Number(e.target.value))}
            />
            <output htmlFor="demo-count" aria-live="polite">
              {count} <span>{count === 1 ? "person" : "people"} · one family response</span>
            </output>
            <p>No guest account needed. This sample does not submit a response.</p>
          </div>
        </TiltCard>

        <div className="editorial-copy">
          <p className="eyebrow">04 / Room for everyone</p>
          <h2>
            A family says yes.
            <br />
            <em>Every person counts.</em>
          </h2>
          <p>
            One reply for the whole family, with a headcount for each ceremony. Clear numbers for
            the host and caterer. A simple welcome for everyone else.
          </p>
        </div>
      </div>
    </section>
  );
}
