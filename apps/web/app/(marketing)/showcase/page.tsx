"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { api, type TemplateSummary } from "@/lib/api";
import { enrichTemplatePalettes } from "@/lib/palettes";
import { AnimatedHeader } from "@/components/marketing/AnimatedHeader";
import { SiteFooter } from "@/components/marketing/SiteFooter";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { TemplateSpecimenViewer } from "@/components/card/TemplateSpecimenViewer";

const DESIGN_FAMILIES = [
  {
    name: "Modern Editorial",
    summary: "Clean geometric typography, generous margins, and crisp contrast.",
  },
  {
    name: "Classic Heritage",
    summary: "Framed arch proportions, warm accents, and timeless formal balance.",
  },
  {
    name: "Joyful Celebrations",
    summary: "Energetic palettes for birthdays, showers, and milestone gatherings.",
  },
  {
    name: "Minimal Luxe",
    summary: "Deep midnight tones with sharp accent lines and modern spacing.",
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
        const enriched = res.templates.map(enrichTemplatePalettes);
        setExamples(enriched);
        if (!selectedId && enriched[0]) {
          setSelectedId(enriched[0].id);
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
      <main id="main-content" className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <p className="eyebrow">Design showcase</p>
        <h1 className="font-display mt-2 text-4xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-5xl">
          Curated invitation templates
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
          Preview how each template looks, then open any design in the Free Studio to edit directly
          on the card and download PNG or PDF at no cost.
        </p>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Design systems overview">
          {DESIGN_FAMILIES.map((fam) => (
            <div
              key={fam.name}
              className="rounded-[14px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-5 shadow-sm"
            >
              <h2 className="font-display text-lg font-bold text-[var(--is-color-ink-950)]">{fam.name}</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">{fam.summary}</p>
            </div>
          ))}
        </section>

        {loading ? (
          <div className="mt-8 h-96 animate-pulse rounded-[20px] bg-[var(--is-color-paper-200)]" />
        ) : active ? (
          <section className="mt-8 grid gap-6 lg:grid-cols-[300px_1fr]" aria-label="Interactive showcase specimen">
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
                        ? "border-[var(--is-color-terracotta-600)] bg-[var(--is-color-paper-0)] shadow-sm"
                        : "border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)]/80 hover:bg-[var(--is-color-paper-0)]"
                    }`}
                  >
                    <div className="w-16 shrink-0">
                      <TemplateCardArt template={item} heightClass="h-16" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold tracking-wider text-[var(--is-color-terracotta-600)] uppercase">
                        {item.category}
                      </p>
                      <p className="font-display truncate text-base font-bold text-[var(--is-color-ink-950)]">{item.name}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-[20px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-100)] p-5 sm:p-8">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="eyebrow">{active.category}</p>
                  <h2 className="font-display text-2xl font-bold text-[var(--is-color-ink-950)] sm:text-3xl">{active.name}</h2>
                  <p className="mt-1 text-sm text-[var(--is-color-ink-700)]">{active.description}</p>
                </div>
                <Link
                  href={`/studio?template=${active.id}`}
                  className="atelier-button"
                >
                  Edit &amp; download free →
                </Link>
              </div>
              <TemplateSpecimenViewer template={active} />
            </div>
          </section>
        ) : (
          <div className="mt-8 rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-10 text-center">
            <p className="font-display text-xl font-bold">Curated examples are temporarily unavailable</p>
            <Link href="/how-it-works" className="mt-3 inline-block text-sm font-semibold underline">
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
