"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { api, type TemplateSummary } from "@/lib/api";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";
import { TiltCard } from "@/components/card/CardAtmosphere";

/**
 * Animated template showcase. Client-fetched so the marketing build never
 * depends on the API being up at build time (graceful empty state otherwise).
 * Displays 5 curated showcase cards representing all four event categories.
 */
export function TemplateShowcase() {
  const [templates, setTemplates] = useState<TemplateSummary[] | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    api
      .templates()
      .then((r) => !cancelled && setTemplates(r.templates))
      .catch(() => !cancelled && setTemplates([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const featured = useMemo(() => {
    if (!templates || templates.length === 0) return [];
    if (templates.length <= 5) return templates;
    const picked: TemplateSummary[] = [];
    for (const cat of ["wedding", "engagement", "birthday", "housewarming"]) {
      const match = templates.find((t) => t.category === cat && !picked.includes(t));
      if (match) picked.push(match);
    }
    for (const t of templates) {
      if (picked.length >= 5) break;
      if (!picked.includes(t)) picked.push(t);
    }
    return picked.slice(0, 5);
  }, [templates]);

  if (!templates || featured.length === 0) return null;

  return (
    <section className="rule template-gallery" aria-label="Template showcase">
      <div className="mx-auto max-w-6xl px-5 py-16 sm:py-22">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">02 / Find your kind of beautiful</p>
            <h2 className="font-display mt-2 text-3xl tracking-tight sm:text-4xl">
              An occasion. A personality. A paper.
            </h2>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[var(--is-color-ink-700)] sm:text-base">
              Every template is crafted bilingually — Tamil and English tested together, never
              translated as an afterthought.
            </p>
          </div>
          <Link
            href="/templates"
            className="text-sm font-medium text-[var(--is-color-terracotta-600)] underline-offset-4 hover:underline"
          >
            Browse all {templates.length} templates →
          </Link>
        </div>

        <div className="template-paper-stack">
          {featured.map((t, i) => (
            <motion.div
              key={t.id}
              initial={false}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
            >
              <TemplateCard template={t} />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function TemplateCard({ template }: { template: TemplateSummary }) {
  const [activePalette, setActivePalette] = useState(0);
  const p = template.palettes[activePalette] ?? template.palettes[0]!;

  return (
    <TiltCard intensity={6} className="h-full rounded-[16px]">
      <article className="group flex h-full flex-col rounded-[16px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-0)] p-3.5 shadow-[0_6px_22px_rgba(20,16,12,0.05)] transition-shadow hover:shadow-[0_16px_42px_rgba(20,16,12,0.14)]">
        <TemplateCardArt template={template} paletteIndex={activePalette} heightClass="h-56" />

      {/* Palette switcher (interactive preview) */}
      <div className="mt-3 flex items-center gap-2 px-0.5">
        {template.palettes.map((pal, idx) => (
          <button
            key={pal.id}
            type="button"
            aria-label={`Preview ${pal.name} palette`}
            aria-pressed={idx === activePalette}
            onClick={(e) => {
              e.preventDefault();
              setActivePalette(idx);
            }}
            className={`h-5 w-5 rounded-full border transition-transform hover:scale-110 ${
              idx === activePalette
                ? "scale-110 border-[var(--is-color-ink-900)]"
                : "border-[var(--is-color-ink-800)]/25"
            }`}
            style={{ background: pal.bg, boxShadow: `inset 0 0 0 2px ${pal.accent}` }}
          />
        ))}
        <span className="ml-auto truncate text-[0.65rem] text-[var(--is-color-ink-600)]">
          {p.name}
        </span>
      </div>

      <p className="mt-3 px-0.5 text-[0.68rem] font-semibold tracking-[0.16em] text-[var(--is-color-terracotta-600)] uppercase">
        {template.category}
      </p>
      <h3 className="font-display mt-0.5 px-0.5 text-lg">
        <Link
          href={`/templates/${template.id}`}
          className="transition-colors hover:text-[var(--is-color-terracotta-600)]"
        >
          {template.name} ↗
        </Link>
      </h3>
      <p className="mt-1 line-clamp-2 px-0.5 text-xs leading-relaxed text-[var(--is-color-ink-700)]">
        {template.description}
      </p>
      </article>
    </TiltCard>
  );
}
