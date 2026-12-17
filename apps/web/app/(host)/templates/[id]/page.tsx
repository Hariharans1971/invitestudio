"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api, type TemplateSummary } from "@/lib/api";
import { TemplateSpecimenViewer } from "@/components/card/TemplateSpecimenViewer";
import { TemplateCardArt } from "@/components/card/TemplateCardArt";

const RECENT_KEY = "invitestudio-recent-templates";

export default function TemplateDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;

  const [template, setTemplate] = useState<TemplateSummary | null>(null);
  const [related, setRelated] = useState<TemplateSummary[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.template(id), api.templates()])
      .then(([res, allRes]) => {
        if (cancelled) return;
        const tpl = res.template;
        setTemplate(tpl);
        setRelated(
          allRes.templates
            .filter(
              (t) =>
                t.id !== tpl.id &&
                (t.category === tpl.category || t.designSystem === tpl.designSystem),
            )
            .slice(0, 3),
        );
        setLoading(false);
        try {
          const prev = JSON.parse(localStorage.getItem(RECENT_KEY) ?? "[]") as string[];
          const next = [tpl.id, ...prev.filter((x) => x !== tpl.id)].slice(0, 6);
          localStorage.setItem(RECENT_KEY, JSON.stringify(next));
        } catch {
          /* ignore */
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Template not found");
          setLoading(false);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <main id="main-content" className="py-12">
        <div className="h-96 animate-pulse rounded-[22px] bg-[var(--is-color-paper-200)]" />
      </main>
    );
  }

  if (error || !template) {
    return (
      <main id="main-content" className="py-12 text-center">
        <h1 className="font-display text-2xl">Template not found</h1>
        <p className="mt-2 text-sm text-[var(--is-color-ink-600)]">{error ?? "Could not load template."}</p>
        <Link href="/templates" className="mt-4 inline-block text-sm underline">
          ← All templates
        </Link>
      </main>
    );
  }

  return (
    <main id="main-content" className="pb-12">
      <Link
        href="/templates"
        className="inline-block text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase hover:text-[var(--is-color-terracotta-600)]"
      >
        ← All templates
      </Link>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="rounded-[22px] border border-[var(--is-color-ink-800)]/12 bg-[var(--is-color-paper-100)] p-5 sm:p-8">
          <TemplateSpecimenViewer template={template} />
        </div>

        <div className="lg:sticky lg:top-24">
          <p className="eyebrow">
            {template.category}
            {template.designSystem ? ` · ${template.designSystem.replace("-", " ")}` : ""}
          </p>
          <h1 className="font-display mt-2 text-4xl tracking-tight sm:text-5xl">
            {template.name}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[var(--is-color-ink-700)]">
            {template.description}
          </p>

          <dl className="rule mt-8 grid grid-cols-2 gap-6 pt-6">
            <div>
              <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Layout &amp; format
              </dt>
              <dd className="mt-1 text-sm font-medium capitalize">
                {template.layout}{template.format ? ` · ${template.format}` : ""}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Photographs
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {template.photoSlots.length === 0
                  ? "Type-focused (no photos)"
                  : `${template.photoSlots.length} slot${template.photoSlots.length === 1 ? "" : "s"}`}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Multiple ceremonies
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {template.supportsMultipleCeremonies ? "Supported" : "Single event"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Guest wishes
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {template.supportsWishes ? "Supported" : "Not in this design"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Typography
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {template.typographies.map((t) => t.name).join(" · ")}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium tracking-wider text-[var(--is-color-ink-600)] uppercase">
                Opening motion
              </dt>
              <dd className="mt-1 text-sm font-medium">
                {template.animations.map((a) => a.name).join(" · ")}
              </dd>
            </div>
          </dl>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href={`/create?template=${template.id}`}
              className="atelier-button flex-1 sm:flex-initial"
            >
              Customise this design <span aria-hidden="true">↗</span>
            </Link>
            <Link
              href="/templates"
              className="inline-flex items-center justify-center rounded-[10px] border border-[var(--is-color-ink-800)]/20 px-6 py-3 text-sm font-medium hover:bg-[var(--is-color-paper-100)]"
            >
              All templates
            </Link>
          </div>

          <p className="mt-5 text-xs text-[var(--is-color-ink-600)]">
            Switch templates anytime in the studio without losing your ceremonies, venues or
            bilingual wording.
          </p>
        </div>
      </div>

      {related.length > 0 && (
        <section className="rule mt-14 pt-10" aria-label="Related designs">
          <h2 className="font-display text-2xl">Related designs</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/templates/${r.id}`}
                className="rounded-[14px] border border-[var(--is-color-ink-800)]/12 bg-white p-4 transition-shadow hover:shadow-md"
              >
                <TemplateCardArt template={r} heightClass="h-40" />
                <p className="mt-3 text-[0.65rem] font-semibold tracking-wider text-[var(--is-color-terracotta-600)] uppercase">
                  {r.category}
                </p>
                <p className="font-display mt-0.5 text-lg">{r.name}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
