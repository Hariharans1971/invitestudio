"use client";

import { useState } from "react";
import Link from "next/link";
import { CardCorners, CardCrest, CardDivider, WaxSeal } from "@/components/card/CardOrnament";
import { FloatingPetals, TiltCard } from "@/components/card/CardAtmosphere";

interface DeckCard {
  id: string;
  templateId: string;
  tag: string;
  title: string;
  layout: "ceremonial" | "editorial" | "minimal" | "festive";
  bg: string;
  fg: string;
  accent: string;
  namesEn: string;
  namesTa: string;
  ceremony: string;
  date: string;
  venue: string;
  seal: string;
  image: string;
}

const DECK_CARDS: DeckCard[] = [
  {
    id: "royal-arch",
    templateId: "wedding-01",
    tag: "Wedding · Ceremonial Arch",
    title: "Thiruvizha Kolam",
    layout: "ceremonial",
    bg: "#5c1a20",
    fg: "#fdfbf6",
    accent: "#ddb55f",
    namesEn: "Karthik & Priya",
    namesTa: "கார்த்திக் & பிரியா",
    ceremony: "Muhurtham · 06:30 AM",
    date: "10 FEBRUARY 2027",
    venue: "Sri Krishna Mandapam · Chennai",
    seal: "K·P",
    image: "/images/mandapam-floral.jpg",
  },
  {
    id: "kovil-brass",
    templateId: "wedding-03",
    tag: "Wedding · Temple Heritage",
    title: "Kovil Archanai",
    layout: "ceremonial",
    bg: "#14100c",
    fg: "#fdfbf6",
    accent: "#ddb55f",
    namesEn: "Arun & Meera",
    namesTa: "அருண் & மீரா",
    ceremony: "Thirumanjanam · 07:15 AM",
    date: "22 MARCH 2027",
    venue: "Kapaleeshwarar Courtyard · Mylapore",
    seal: "A·M",
    image: "/images/temple-gopuram.jpg",
  },
  {
    id: "taali-editorial",
    templateId: "engagement-01",
    tag: "Engagement · Editorial Folio",
    title: "Taali Tie",
    layout: "editorial",
    bg: "#b4451f",
    fg: "#fdfbf6",
    accent: "#fdfbf6",
    namesEn: "Siddharth & Divya",
    namesTa: "சித்தார்த் & திவ்யா",
    ceremony: "Nichayathartham · 10:30 AM",
    date: "14 APRIL 2027",
    venue: "Lotus Pavilion · Adyar",
    seal: "S·D",
    image: "/images/temple-lamps.jpg",
  },
  {
    id: "gruhapravesam",
    templateId: "housewarming-02",
    tag: "Housewarming · Toranam",
    title: "Tamil Traditional",
    layout: "minimal",
    bg: "#f8f3e9",
    fg: "#1f1a14",
    accent: "#2f5d3a",
    namesEn: "The Sundar Family",
    namesTa: "சுந்தர் குடும்பத்தினர்",
    ceremony: "Gruhapravesam · 05:45 AM",
    date: "02 MAY 2027",
    venue: "18 Besant Avenue · Chennai",
    seal: "✦",
    image: "/images/kolam-courtyard.jpg",
  },
  {
    id: "deepavali-festive",
    templateId: "birthday-01",
    tag: "Birthday · Festive Canopy",
    title: "Deepavali Lights",
    layout: "festive",
    bg: "#1f1a14",
    fg: "#fdfbf6",
    accent: "#e88855",
    namesEn: "Aadhav turns 5!",
    namesTa: "ஆதவ் 5வது பிறந்தநாள்",
    ceremony: "Lanterns & Dinner · 06:30 PM",
    date: "19 JUNE 2027",
    venue: "Banyan Terrace · ECR",
    seal: "5",
    image: "/images/temple-lamps.jpg",
  },
];

/**
 * Interactive 3D fanned multi-card deck showcasing distinct invitation designs,
 * animated SVG crests, and bilingual typography. Pure CSS + inline SVG.
 */
export function MultiCardSuite() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lang, setLang] = useState<"en" | "ta">("en");

  const active = DECK_CARDS[activeIdx]!;
  const total = DECK_CARDS.length;

  function step(delta: number) {
    setActiveIdx((prev) => (prev + delta + total) % total);
  }

  return (
    <section
      className="rule relative overflow-hidden bg-[var(--is-color-paper-50)] py-20 sm:py-24"
      aria-label="Multiple invitation card designs"
    >
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[0.95fr_1.05fr]">
        {/* Left copy + interactive deck controls */}
        <div>
          <p className="eyebrow">01B / Multiple cards &amp; bespoke designs</p>
          <h2 className="font-display mt-3 text-3xl leading-[1.14] tracking-tight sm:text-5xl">
            Every celebration,{" "}
            <em className="text-[var(--is-color-maroon-800)] italic font-normal">
              its own card suite.
            </em>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--is-color-ink-700)] sm:text-base">
            From temple arches and hand-drawn kolam crests to modern editorial folios and mango-leaf
            toranams — each invitation unfolds as a multi-card keepsake.
          </p>

          {/* Design selector pills */}
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Featured card designs">
            {DECK_CARDS.map((card, idx) => {
              const selected = idx === activeIdx;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveIdx(idx)}
                  className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs transition-all ${
                    selected
                      ? "border-[var(--is-color-maroon-800)] bg-[var(--is-color-maroon-800)] font-medium text-[var(--is-color-paper-50)] shadow-sm"
                      : "border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] text-[var(--is-color-ink-700)] hover:border-[var(--is-color-maroon-800)]/45"
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ background: card.bg, border: `1px solid ${card.accent}` }}
                  />
                  {card.title}
                </button>
              );
            })}
          </div>

          {/* Language toggle & next/prev deck navigation */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] p-0.5 text-xs">
              {(["en", "ta"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    lang === l
                      ? "bg-[var(--is-color-ink-900)] text-[var(--is-color-paper-50)]"
                      : "text-[var(--is-color-ink-700)]"
                  }`}
                >
                  {l === "en" ? "English" : "தமிழ்"}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous card design"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] text-sm hover:bg-[var(--is-color-paper-100)]"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next card design"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--atelier-rule)] bg-[var(--is-color-paper-0)] text-sm hover:bg-[var(--is-color-paper-100)]"
              >
                →
              </button>
            </div>

            <Link
              href={`/showcase?design=${active.templateId}`}
              className="atelier-link ml-auto sm:ml-2"
            >
              Preview {active.title} ↗
            </Link>
          </div>
        </div>

        {/* Right: 3D Fanned Multi-Card Stack */}
        <div className="relative mx-auto flex h-[430px] w-full max-w-[390px] items-center justify-center sm:h-[460px]">
          {DECK_CARDS.map((card, idx) => {
            // Circular offset relative to activeIdx
            let rel = (idx - activeIdx + total) % total;
            if (rel > total / 2) rel -= total;
            const isFront = rel === 0;
            const abs = Math.abs(rel);
            const translateX = rel * 34;
            const translateY = abs * 10;
            const rotate = rel * 4.8;
            const scale = 1 - abs * 0.065;
            const zIndex = total - abs;

            return (
              <div
                key={card.id}
                onClick={() => !isFront && setActiveIdx(idx)}
                aria-hidden={!isFront}
                className={`absolute inset-x-3 transition-all duration-500 ease-out ${
                  isFront ? "cursor-default" : "cursor-pointer hover:brightness-105"
                }`}
                style={{
                  zIndex,
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  visibility: abs > 2 ? "hidden" : "visible",
                }}
              >
                <TiltCard intensity={isFront ? 7 : 0} className="rounded-[20px]">
                  <article
                    className={`is-foil-shine relative overflow-hidden rounded-[20px] px-6 py-9 text-center shadow-[0_24px_55px_rgba(20,16,12,0.22)] ${
                      isFront ? "is-card-flip" : ""
                    }`}
                    style={{
                      background: card.bg,
                      color: card.fg,
                      border: `1px solid ${card.accent}66`,
                      minHeight: "380px",
                    }}
                  >
                    <span className="is-card-grain pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
                    {isFront && <FloatingPetals color={card.accent} secondary={card.fg} density="subtle" />}

                    <div
                      className={`pointer-events-none absolute inset-3 ${
                        card.layout === "ceremonial"
                          ? "rounded-t-[130px] rounded-b-[12px]"
                          : card.layout === "editorial"
                            ? "rounded-[4px]"
                            : "rounded-[14px]"
                      }`}
                      style={{
                        border:
                          card.layout === "festive"
                            ? `1px dashed ${card.accent}70`
                            : `1px solid ${card.accent}55`,
                      }}
                      aria-hidden="true"
                    />
                    <CardCorners layout={card.layout} color={card.accent} />

                    <div className="relative z-10 flex flex-col items-center">
                      <div
                        className="mb-3 h-20 w-32 overflow-hidden rounded-t-full rounded-b-[8px] border shadow-sm"
                        style={{ borderColor: `${card.accent}66` }}
                      >
                        <img
                          src={card.image}
                          alt={card.title}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div style={{ color: card.accent }}>
                        <CardCrest
                          layout={card.layout}
                          templateId={card.templateId}
                          className={`h-8 w-12 ${isFront ? "is-kolam-draw" : ""}`}
                        />
                      </div>
                      <p
                        className="mt-3 text-[0.6rem] font-semibold tracking-[0.24em] uppercase opacity-85"
                        style={{ color: card.accent }}
                      >
                        {card.tag}
                      </p>
                      <h3
                        className={`font-display mt-3 text-3xl leading-tight ${
                          lang === "ta" ? "font-tamil text-2xl" : ""
                        }`}
                        style={{ color: card.accent }}
                      >
                        {lang === "ta" ? card.namesTa : card.namesEn}
                      </h3>
                      <p className="mt-1.5 text-xs opacity-85" style={{ color: card.fg }}>
                        {lang === "ta" ? card.namesEn : card.namesTa}
                      </p>

                      <CardDivider color={card.accent} animate={isFront} className="my-5" />

                      <p className="text-xs font-medium tracking-[0.14em] uppercase" style={{ color: card.fg }}>
                        {card.date}
                      </p>
                      <p className="mt-1 text-xs opacity-85" style={{ color: card.fg }}>
                        {card.ceremony}
                      </p>
                      <p className="mt-0.5 text-[11px] opacity-75" style={{ color: card.fg }}>
                        {card.venue}
                      </p>

                      <div className="mt-5">
                        <WaxSeal
                          label={card.seal}
                          bg={card.accent}
                          fg={card.bg === "#f8f3e9" ? "#fdfbf6" : card.bg}
                          size="sm"
                        />
                      </div>
                    </div>
                  </article>
                </TiltCard>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
