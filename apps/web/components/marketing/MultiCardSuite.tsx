"use client";

import { useState } from "react";
import Link from "next/link";

interface DeckCard {
  id: string;
  templateId: string;
  tag: string;
  title: string;
  bg: string;
  fg: string;
  accent: string;
  names: string;
  ceremony: string;
  date: string;
  venue: string;
}

const DECK_CARDS: DeckCard[] = [
  {
    id: "modern-union",
    templateId: "wedding-01",
    tag: "Wedding",
    title: "Forest Emerald",
    bg: "#0f3d2e",
    fg: "#ffffff",
    accent: "#e5c158",
    names: "Maya & Liam",
    ceremony: "Ceremony - 5:30 PM",
    date: "14 NOVEMBER 2026",
    venue: "Glasshouse Pavilion - City Center",
  },
  {
    id: "clean-ivory",
    templateId: "wedding-03",
    tag: "Wedding",
    title: "Rose Blush",
    bg: "#fff1f2",
    fg: "#881337",
    accent: "#be123c",
    names: "Nikhil & Sara",
    ceremony: "Vows & Dinner - 6:30 PM",
    date: "22 MARCH 2027",
    venue: "Botanical Hall - Westside",
  },
  {
    id: "engagement-slate",
    templateId: "engagement-01",
    tag: "Engagement",
    title: "Ocean Teal",
    bg: "#0d5c63",
    fg: "#ffffff",
    accent: "#fde047",
    names: "Rohan & Elena",
    ceremony: "Engagement Party - 7:00 PM",
    date: "14 APRIL 2027",
    venue: "Skyline Terrace - Downtown",
  },
  {
    id: "housewarming-emerald",
    templateId: "housewarming-01",
    tag: "Housewarming",
    title: "Botanical Sage",
    bg: "#f2f6f0",
    fg: "#1b3b2b",
    accent: "#166534",
    names: "The Rao Family",
    ceremony: "Open House & Brunch - 10:30 AM",
    date: "02 MAY 2027",
    venue: "312 Elm Street - Oakwood",
  },
  {
    id: "birthday-coral",
    templateId: "birthday-01",
    tag: "Birthday",
    title: "Festive Coral",
    bg: "#b84a27",
    fg: "#ffffff",
    accent: "#fef08a",
    names: "Aria turns 5",
    ceremony: "Games & Dinner - 6:00 PM",
    date: "19 JUNE 2027",
    venue: "Garden Loft - East Bay",
  },
];

/**
 * Interactive multi-card deck showcasing distinct compact card layouts.
 */
export function MultiCardSuite() {
  const [activeIdx, setActiveIdx] = useState(0);
  const active = DECK_CARDS[activeIdx]!;
  const total = DECK_CARDS.length;

  function step(delta: number) {
    setActiveIdx((prev) => (prev + delta + total) % total);
  }

  return (
    <section
      className="rule relative overflow-hidden bg-[var(--is-color-paper-0)] py-12 sm:py-16"
      aria-label="Multiple invitation card designs"
    >
      <div className="mx-auto grid max-w-[1360px] items-center gap-10 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
        <div>
          <p className="eyebrow">Compact, clean card formats</p>
          <h2 className="font-display mt-2 text-3xl font-bold leading-tight tracking-tight text-[var(--is-color-ink-950)] sm:text-4xl">
            Every occasion fits cleanly on one screen.
          </h2>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-[var(--is-color-ink-700)]">
            No stretched layouts or cluttered borders. Switch styles anytime without re-typing your
            details — then export free as PNG/PDF or share as a live RSVP link.
          </p>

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
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-all ${
                    selected
                      ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-terracotta-600)] text-white shadow-sm"
                      : "border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-50)] text-[var(--is-color-ink-800)] hover:border-[var(--is-color-terracotta-600)]"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full"
                    style={{ background: card.bg, border: `1px solid ${card.accent}` }}
                  />
                  {card.title}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous card design"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-0)] text-base font-semibold hover:bg-[var(--is-color-paper-100)]"
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next card design"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--is-color-paper-300)] bg-[var(--is-color-paper-0)] text-base font-semibold hover:bg-[var(--is-color-paper-100)]"
              >
                →
              </button>
            </div>

            <Link
              href={`/studio?template=${active.templateId}`}
              className="atelier-button"
            >
              Edit {active.title} free →
            </Link>
          </div>
        </div>

        <div className="relative mx-auto flex h-[390px] w-full max-w-[380px] items-center justify-center sm:h-[410px]">
          {DECK_CARDS.map((card, idx) => {
            let rel = (idx - activeIdx + total) % total;
            if (rel > total / 2) rel -= total;
            const isFront = rel === 0;
            const abs = Math.abs(rel);
            const translateX = rel * 32;
            const translateY = abs * 8;
            const rotate = rel * 4;
            const scale = 1 - abs * 0.06;
            const zIndex = total - abs;

            return (
              <div
                key={card.id}
                onClick={() => !isFront && setActiveIdx(idx)}
                aria-hidden={!isFront}
                className={`absolute inset-x-3 transition-all duration-400 ease-out ${
                  isFront ? "cursor-default" : "cursor-pointer hover:brightness-105"
                }`}
                style={{
                  zIndex,
                  transform: `translate3d(${translateX}px, ${translateY}px, 0) rotate(${rotate}deg) scale(${scale})`,
                  visibility: abs > 2 ? "hidden" : "visible",
                }}
              >
                <article
                  className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[20px] p-8 text-center shadow-xl"
                  style={{
                    background: card.bg,
                    color: card.fg,
                    border: `2px solid ${card.accent}`,
                  }}
                >
                  <div>
                    <p
                      className="text-xs font-semibold tracking-[0.18em] uppercase"
                      style={{ color: card.accent }}
                    >
                      {card.tag}
                    </p>
                    <h3
                      className="font-display mt-5 text-3xl font-bold leading-tight"
                      style={{ color: card.fg }}
                    >
                      {card.names}
                    </h3>
                  </div>

                  <div className="my-5 h-px w-full opacity-25" style={{ background: card.fg }} />

                  <div>
                    <p className="text-sm font-semibold tracking-wide" style={{ color: card.accent }}>
                      {card.date}
                    </p>
                    <p className="mt-1.5 text-sm font-medium" style={{ color: card.fg }}>
                      {card.ceremony}
                    </p>
                    <p className="mt-1 text-sm opacity-80" style={{ color: card.fg }}>
                      {card.venue}
                    </p>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
