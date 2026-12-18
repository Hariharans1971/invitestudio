"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { api, type TemplateSummary } from "@/lib/api";
import { enrichTemplatePalettes } from "@/lib/palettes";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";

/**
 * Full-width curated template grid so visitors can jump directly into editing & free export.
 */
export function TemplateShowcase() {
  const [templates, setTemplates] = useState<TemplateSummary[] | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    let cancelled = false;
    api
      .showcaseTemplates()
      .then((r) => !cancelled && setTemplates(r.templates.map(enrichTemplatePalettes)))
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
      <div className="mx-auto max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Ready-to-edit templates</p>
            <h2 className="font-display mt-1 text-3xl font-bold tracking-tight text-[var(--is-color-ink-950)] sm:text-4xl">
              Pick a card, click any line to edit, download free.
            </h2>
            <p className="mt-2 max-w-2xl text-base leading-relaxed text-[var(--is-color-ink-700)]">
              Clean, fixed-proportion card templates designed for weddings, birthdays,
              engagements, and housewarmings — in English, Tamil, or both.
            </p>
          </div>
          <Link
            href="/showcase"
            className="text-base font-semibold text-[var(--is-color-terracotta-600)] underline underline-offset-4"
          >
            View all showcase designs →
          </Link>
        </div>

        <div className="template-paper-stack">
          {featured.map((t, i) => (
            <motion.div
              key={t.id}
              initial={false}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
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
    <article className="group flex h-full flex-col rounded-[16px] border border-[var(--is-color-paper-200)] bg-[var(--is-color-paper-0)] p-3.5 shadow-sm transition-shadow hover:shadow-md">
      <TemplateCardArt template={template} paletteIndex={activePalette} heightClass="h-56" />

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
                ? "scale-110 border-[var(--is-color-ink-950)] ring-2 ring-[var(--is-color-terracotta-600)]"
                : "border-[var(--is-color-paper-300)]"
            }`}
            style={{ background: pal.bg, boxShadow: `inset 0 0 0 2px ${pal.accent}` }}
          />
        ))}
        <span className="ml-auto truncate text-xs font-medium text-[var(--is-color-ink-600)]">
          {p.name}
        </span>
      </div>

      <p className="mt-3 px-0.5 text-xs font-semibold tracking-wider text-[var(--is-color-terracotta-600)] uppercase">
        {template.category}
      </p>
      <h3 className="font-display mt-0.5 px-0.5 text-lg font-bold text-[var(--is-color-ink-950)]">
        <Link
          href={`/studio?template=${template.id}`}
          className="transition-colors hover:text-[var(--is-color-terracotta-600)]"
        >
          {template.name} →
        </Link>
      </h3>
      <p className="mt-1 line-clamp-2 px-0.5 text-sm leading-relaxed text-[var(--is-color-ink-700)]">
        {template.description}
      </p>
    </article>
  );
}
