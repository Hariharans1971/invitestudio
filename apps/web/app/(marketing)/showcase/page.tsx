"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { api, type TemplateSummary } from "@/lib/api";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { GetStartedLink } from "@/components/marketing/GetStartedLink";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { TemplateSpecimenViewer } from "@/components/card/TemplateSpecimenViewer";

const DESIGN_FAMILIES = [
  {
    name: "Tamil Heritage",
    summary: "Temple architecture, kolam linework, handmade paper, brass gold and maroon.",
  },
  {
    name: "Modern Editorial",
    summary: "Magazine typography, quiet whitespace and restrained geometric framing.",
  },
  {
    name: "Joyful Celebrations",
    summary: "Festive botanicals, expressive colourways and warm birthday energy.",
  },
  {
    name: "Royal Luxury",
    summary: "Deep jewel tones, gold foil borders and ceremonial heirloom proportions.",
  },
] as const;

function ShowcaseInner() {
  const searchParams = useSearchParams();
  const initialDesign = searchParams.get("design");

  const [examples, setExamples] = useState<TemplateSummary[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(initialDesign);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    api
      .showcaseTemplates()
      .then((res) => {
        if (cancelled) return;
        setExamples(res.templates);
        if (!selectedId && res.templates[0]) {
          setSelectedId(res.templates[0].id);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const active = examples.find((e) => e.id === selectedId) ?? examples[0] ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      <AnimatedHeader />
      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-5 py-12 sm:py-16">
        <p className="eyebrow">Design showcase</p>
        <h1 className="font-display mt-3 text-4xl tracking-tight sm:text-5xl">
          Curated greeting card specimens
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          Inspect how InviteStudio pairs Tamil &amp; English typography, sealed envelopes and ceremony
          schedules across occasions. Sign in to unlock the full template studio.
        </p>

        {/* Four design system pillars */}
        <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Design systems overview">
          {DESIGN_FAMILIES.map((fam) => (
            <div
              key={fam.name}
              className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-4"
            >
              <h2 className="font-display text-lg text-[var(--is-color-maroon-800)]">{fam.name}</h2>
              <p className="mt-1.5 text-xs leading-relaxed text-[var(--is-color-ink-700)]">{fam.summary}</p>
            </div>
          ))}
        </section>

        {/* Interactive curated specimen */}
        {loading ? (
          <div className="mt-10 h-96 animate-pulse rounded-[22px] bg-[var(--is-color-paper-200)]" />
        ) : active ? (
          <section className="mt-10 grid gap-8 lg:grid-cols-[280px_1fr]" aria-label="Interactive showcase specimen">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Curated examples ({examples.length})
              </p>
              {examples.map((item) => {
                const isSelected = item.id === active.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center gap-3 rounded-[14px] border p-3 text-left transition-all ${
                      isSelected
                        ? "border-[var(--is-color-maroon-800)] bg-[var(--is-color-paper-0)] shadow-sm"
                        : "border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)]/70 hover:bg-[var(--is-color-paper-0)]"
                    }`}
                  >
                    <div className="w-16 shrink-0">
                      <TemplateCardArt template={item} heightClass="h-16" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[0.65rem] font-semibold tracking-wider text-[var(--is-color-terracotta-600)] uppercase">
                        {item.category}
                      </p>
                      <p className="font-display truncate text-base">{item.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-[22px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-100)] p-5 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">{active.category}</p>
                  <h2 className="font-display text-2xl sm:text-3xl">{active.name}</h2>
                  <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">{active.description}</p>
                </div>
                <GetStartedLink
                  authenticatedHref={`/create?template=${active.id}`}
                  next={`/create?template=${active.id}`}
                  className="atelier-button"
                >
                  Use this style in studio <span aria-hidden="true">↗</span>
                </GetStartedLink>
              </div>
              <TemplateSpecimenViewer template={active} />
            </div>
          </section>
        ) : (
          <div className="mt-10 rounded-[16px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-10 text-center">
            <p className="font-display text-xl">Curated examples are temporarily unavailable</p>
            <Link href="/how-it-works" className="mt-3 inline-block text-sm underline">
              See how InviteStudio works →
            </Link>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

export default function ShowcasePage() {
  return (
    <Suspense>
      <ShowcaseInner />
    </Suspense>
  );
}
